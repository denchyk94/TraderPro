package services

import (
	"encoding/json"
	"fmt"
	"net/http"
	"sort"
	"time"

	"github.com/traderpro/backend/internal/models"
)

// Frankfurter v2 API – https://api.frankfurter.dev/v2
const frankfurterBase = "https://api.frankfurter.dev/v2"

type FrankfurterService struct {
	client *http.Client
}

func NewFrankfurterService() *FrankfurterService {
	return &FrankfurterService{
		client: &http.Client{Timeout: 12 * time.Second},
	}
}

// ---------- V2 response shapes ----------

// fkRateRecord is a single row returned by GET /v2/rates
type fkRateRecord struct {
	Date  string  `json:"date"`
	Base  string  `json:"base"`
	Quote string  `json:"quote"`
	Rate  float64 `json:"rate"`
}

// fkCurrency is one entry in GET /v2/currencies
type fkCurrency struct {
	IsoCode string `json:"iso_code"`
	Name    string `json:"name"`
}

// ---------- Public methods ----------

// GetLatestRates returns today's rates for all currencies with base as the denominator.
func (s *FrankfurterService) GetLatestRates(base string) (*models.CurrencyRates, error) {
	url := fmt.Sprintf("%s/rates?base=%s", frankfurterBase, base)
	var records []fkRateRecord
	if err := s.get(url, &records); err != nil {
		return nil, err
	}

	ratesMap := make(map[string]float64, len(records))
	date := ""
	for _, r := range records {
		ratesMap[r.Quote] = r.Rate
		if date == "" {
			date = r.Date
		}
	}
	return &models.CurrencyRates{Base: base, Date: date, Rates: ratesMap}, nil
}

// GetHistory returns historical exchange rates for a single pair over the given period.
// Short periods use daily granularity; longer ones use weekly or monthly grouping.
func (s *FrankfurterService) GetHistory(base, target, period string) (*models.CurrencyHistory, error) {
	start := periodStart(period)
	end := time.Now().Format("2006-01-02")

	// Choose grouping to keep the number of data points reasonable
	groupParam := ""
	switch period {
	case "3m", "6m":
		groupParam = "&group=week"
	case "1y", "3y":
		groupParam = "&group=month"
	}
	// 7d and 1m → no grouping (daily, ≤31 points)

	url := fmt.Sprintf("%s/rates?base=%s&quotes=%s&from=%s&to=%s%s",
		frankfurterBase, base, target, start, end, groupParam)

	var records []fkRateRecord
	if err := s.get(url, &records); err != nil {
		return nil, err
	}

	points := make([]models.DataPoint, 0, len(records))
	for _, r := range records {
		points = append(points, models.DataPoint{Date: r.Date, Value: r.Rate})
	}
	sort.Slice(points, func(i, j int) bool { return points[i].Date < points[j].Date })

	return &models.CurrencyHistory{
		Base:   base,
		Target: target,
		Period: period,
		Data:   points,
	}, nil
}

// GetCurrencyList returns a map of ISO code → currency name for all active currencies.
func (s *FrankfurterService) GetCurrencyList() (*models.CurrencyList, error) {
	url := fmt.Sprintf("%s/currencies", frankfurterBase)
	var currencies []fkCurrency
	if err := s.get(url, &currencies); err != nil {
		return nil, err
	}

	nameMap := make(map[string]string, len(currencies))
	for _, c := range currencies {
		nameMap[c.IsoCode] = c.Name
	}
	return &models.CurrencyList{Currencies: nameMap}, nil
}

// ---------- Helpers ----------

func (s *FrankfurterService) get(url string, dest interface{}) error {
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

func periodStart(period string) string {
	now := time.Now()
	switch period {
	case "7d":
		return now.AddDate(0, 0, -7).Format("2006-01-02")
	case "3m":
		return now.AddDate(0, -3, 0).Format("2006-01-02")
	case "6m":
		return now.AddDate(0, -6, 0).Format("2006-01-02")
	case "1y":
		return now.AddDate(-1, 0, 0).Format("2006-01-02")
	case "3y":
		return now.AddDate(-3, 0, 0).Format("2006-01-02")
	default: // "1m"
		return now.AddDate(0, -1, 0).Format("2006-01-02")
	}
}
