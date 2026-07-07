package services

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"sort"
	"strconv"
	"time"

	"github.com/traderpro/backend/internal/models"
)

const avBase = "https://www.alphavantage.co/query"

type AlphaVantageService struct {
	client *http.Client
	apiKey string
}

func NewAlphaVantageService() *AlphaVantageService {
	return &AlphaVantageService{
		client: &http.Client{Timeout: 15 * time.Second},
		apiKey: os.Getenv("ALPHA_VANTAGE_API_KEY"),
	}
}

// ---------- Commodity ----------

// avCommodityResp is the response shape for standard commodity functions
// (WTI, BRENT, NATURAL_GAS, COPPER, ALUMINUM, WHEAT, CORN, COFFEE, etc.)
type avCommodityResp struct {
	Information string `json:"Information"`
	ErrorMsg    string `json:"Error Message"`
	Name        string `json:"name"`
	Interval    string `json:"interval"`
	Unit        string `json:"unit"`
	Data        []struct {
		Date  string `json:"date"`
		Value string `json:"value"`
	} `json:"data"`
}

// avFXMonthlyResp is used for precious metals (XAU, XAG) via FX_MONTHLY
type avFXMonthlyResp struct {
	Information string `json:"Information"`
	ErrorMsg    string `json:"Error Message"`
	MetaData    struct {
		FromSymbol string `json:"2. From Symbol"`
		ToSymbol   string `json:"3. To Symbol"`
	} `json:"Meta Data"`
	TimeSeries map[string]struct {
		Open  string `json:"1. open"`
		High  string `json:"2. high"`
		Low   string `json:"3. low"`
		Close string `json:"4. close"`
	} `json:"Time Series FX (Monthly)"`
}

// avTreasuryResp is the response shape for TREASURY_YIELD
type avTreasuryResp struct {
	Information string `json:"Information"`
	ErrorMsg    string `json:"Error Message"`
	Name        string `json:"name"`
	Interval    string `json:"interval"`
	Unit        string `json:"unit"`
	Data        []struct {
		Date  string `json:"date"`
		Value string `json:"value"`
	} `json:"data"`
}

// GetCommodity fetches historical commodity data. For precious metals (XAU, XAG)
// it uses FX_MONTHLY; for all other symbols it uses the standard commodity function.
func (s *AlphaVantageService) GetCommodity(symbol, interval string) (*models.CommodityData, error) {
	if symbol == "XAU" || symbol == "XAG" {
		return s.getPreciousMetal(symbol)
	}

	url := fmt.Sprintf("%s?function=%s&interval=%s&apikey=%s", avBase, symbol, interval, s.apiKey)
	var raw avCommodityResp
	if err := s.get(url, &raw); err != nil {
		return nil, err
	}
	if raw.Information != "" {
		return nil, fmt.Errorf("alpha vantage rate limit: %s", raw.Information)
	}
	if raw.ErrorMsg != "" {
		return nil, fmt.Errorf("alpha vantage error: %s", raw.ErrorMsg)
	}

	points := parseAvData(raw.Data)
	return &models.CommodityData{
		Symbol:   symbol,
		Name:     raw.Name,
		Unit:     raw.Unit,
		Interval: interval,
		Data:     points,
	}, nil
}

func (s *AlphaVantageService) getPreciousMetal(symbol string) (*models.CommodityData, error) {
	url := fmt.Sprintf("%s?function=FX_MONTHLY&from_symbol=%s&to_symbol=USD&apikey=%s", avBase, symbol, s.apiKey)
	var raw avFXMonthlyResp
	if err := s.get(url, &raw); err != nil {
		return nil, err
	}
	if raw.Information != "" {
		return nil, fmt.Errorf("alpha vantage rate limit: %s", raw.Information)
	}
	if raw.ErrorMsg != "" {
		return nil, fmt.Errorf("alpha vantage error: %s", raw.ErrorMsg)
	}

	points := make([]models.DataPoint, 0, len(raw.TimeSeries))
	for dateStr, candle := range raw.TimeSeries {
		v, err := strconv.ParseFloat(candle.Close, 64)
		if err != nil || v <= 0 {
			continue
		}
		points = append(points, models.DataPoint{Date: dateStr, Value: v})
	}
	sort.Slice(points, func(i, j int) bool { return points[i].Date > points[j].Date })

	name := "Gold (XAU/USD)"
	if symbol == "XAG" {
		name = "Silver (XAG/USD)"
	}
	return &models.CommodityData{
		Symbol:   symbol,
		Name:     name,
		Unit:     "dollar per troy oz",
		Interval: "monthly",
		Data:     points,
	}, nil
}

// ---------- Treasury Yields ----------

func (s *AlphaVantageService) GetTreasuryYield(maturity, interval string) (*models.TreasuryData, error) {
	url := fmt.Sprintf("%s?function=TREASURY_YIELD&interval=%s&maturity=%s&apikey=%s",
		avBase, interval, maturity, s.apiKey)
	var raw avTreasuryResp
	if err := s.get(url, &raw); err != nil {
		return nil, err
	}
	if raw.Information != "" {
		return nil, fmt.Errorf("alpha vantage rate limit: %s", raw.Information)
	}
	if raw.ErrorMsg != "" {
		return nil, fmt.Errorf("alpha vantage error: %s", raw.ErrorMsg)
	}

	return &models.TreasuryData{
		Maturity: maturity,
		Name:     raw.Name,
		Unit:     raw.Unit,
		Data:     parseAvData(raw.Data),
	}, nil
}

// ---------- Helpers ----------

func parseAvData(items []struct {
	Date  string `json:"date"`
	Value string `json:"value"`
}) []models.DataPoint {
	points := make([]models.DataPoint, 0, len(items))
	for _, d := range items {
		v, err := strconv.ParseFloat(d.Value, 64)
		if err != nil || v <= 0 {
			continue
		}
		points = append(points, models.DataPoint{Date: d.Date, Value: v})
	}
	return points
}

func (s *AlphaVantageService) get(url string, dest interface{}) error {
	resp, err := s.client.Get(url)
	if err != nil {
		return fmt.Errorf("HTTP request failed: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("upstream returned status %d", resp.StatusCode)
	}
	return json.NewDecoder(resp.Body).Decode(dest)
}
