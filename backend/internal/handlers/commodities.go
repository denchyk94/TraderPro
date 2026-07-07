package handlers

import (
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/traderpro/backend/internal/cache"
	"github.com/traderpro/backend/internal/models"
	"github.com/traderpro/backend/internal/services"
)

// CommodityInfo defines the static metadata for each tracked commodity.
var commodityList = []models.CommodityInfo{
	// Energy
	{Symbol: "WTI", Name: "WTI Crude Oil", Category: "energy", Unit: "dollar per barrel", DataType: "commodity"},
	{Symbol: "BRENT", Name: "Brent Crude Oil", Category: "energy", Unit: "dollar per barrel", DataType: "commodity"},
	{Symbol: "NATURAL_GAS", Name: "Natural Gas", Category: "energy", Unit: "dollar per million BTU", DataType: "commodity"},
	// Metals
	{Symbol: "COPPER", Name: "Copper", Category: "metals", Unit: "dollar per pound", DataType: "commodity"},
	{Symbol: "ALUMINUM", Name: "Aluminum", Category: "metals", Unit: "dollar per metric ton", DataType: "commodity"},
	{Symbol: "XAU", Name: "Gold", Category: "metals", Unit: "dollar per troy oz", DataType: "fx"},
	{Symbol: "XAG", Name: "Silver", Category: "metals", Unit: "dollar per troy oz", DataType: "fx"},
	// Agricultural
	{Symbol: "WHEAT", Name: "Wheat", Category: "agricultural", Unit: "dollar per bushel", DataType: "commodity"},
	{Symbol: "CORN", Name: "Corn", Category: "agricultural", Unit: "dollar per bushel", DataType: "commodity"},
	{Symbol: "COFFEE", Name: "Coffee", Category: "agricultural", Unit: "dollar per pound", DataType: "commodity"},
}

type CommodityHandler struct {
	svc   *services.AlphaVantageService
	cache *cache.Cache
}

func NewCommodityHandler(svc *services.AlphaVantageService, c *cache.Cache) *CommodityHandler {
	return &CommodityHandler{svc: svc, cache: c}
}

// GetAll returns a summary (symbol, name, category, latest price, % change) for all commodities.
func (h *CommodityHandler) GetAll(c *gin.Context) {
	key := "commodities_summary"

	if cached, ok := h.cache.Get(key); ok {
		c.JSON(http.StatusOK, cached)
		return
	}

	// Fetch all commodities concurrently to avoid slow sequential calls.
	type indexed struct {
		idx     int
		result *models.CommoditySummary
	}
	ch := make(chan indexed, len(commodityList))
	var wg sync.WaitGroup
	for i, info := range commodityList {
		wg.Add(1)
		go func(idx int, info models.CommodityInfo) {
			defer wg.Done()
			data, err := h.svc.GetCommodity(info.Symbol, "monthly")
			if err != nil {
				ch <- indexed{idx, nil}
				return
			}
			var latest, prev float64
			if len(data.Data) > 0 {
				latest = data.Data[0].Value
			}
			if len(data.Data) > 1 {
				prev = data.Data[1].Value
			}
			var changePct float64
			if prev > 0 {
				changePct = (latest - prev) / prev * 100
			}
			s := models.CommoditySummary{
				Symbol:   info.Symbol,
				Name:     info.Name,
				Category: info.Category,
				Unit:     info.Unit,
				Price:    latest,
				Change:   changePct,
			}
			ch <- indexed{idx, &s}
		}(i, info)
	}
	go func() { wg.Wait(); close(ch) }()

	// Preserve original order.
	ordered := make([]*models.CommoditySummary, len(commodityList))
	for item := range ch {
		ordered[item.idx] = item.result
	}
	summaries := make([]models.CommoditySummary, 0, len(commodityList))
	for _, s := range ordered {
		if s != nil {
			summaries = append(summaries, *s)
		}
	}

	h.cache.Set(key, summaries, 4*time.Hour)
	c.JSON(http.StatusOK, summaries)
}

// GetHistory returns historical data for a single commodity.
// Path: /:symbol   Query: ?interval=monthly (monthly|weekly|daily)
func (h *CommodityHandler) GetHistory(c *gin.Context) {
	symbol := strings.ToUpper(c.Param("symbol"))
	interval := c.DefaultQuery("interval", "monthly")
	key := "commodity_history:" + symbol + ":" + interval

	if cached, ok := h.cache.Get(key); ok {
		c.JSON(http.StatusOK, cached)
		return
	}

	data, err := h.svc.GetCommodity(symbol, interval)
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
		return
	}

	h.cache.Set(key, data, 4*time.Hour)
	c.JSON(http.StatusOK, data)
}
