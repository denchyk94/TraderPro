package handlers

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/traderpro/backend/internal/cache"
	"github.com/traderpro/backend/internal/models"
	"github.com/traderpro/backend/internal/services"
)

var maturities = []struct {
	key   string
	label string
}{
	{"3month", "3M"},
	{"2year", "2Y"},
	{"5year", "5Y"},
	{"7year", "7Y"},
	{"10year", "10Y"},
	{"30year", "30Y"},
}

type BondHandler struct {
	svc   *services.AlphaVantageService
	cache *cache.Cache
}

func NewBondHandler(svc *services.AlphaVantageService, c *cache.Cache) *BondHandler {
	return &BondHandler{svc: svc, cache: c}
}

// GetTreasuries returns the latest yield for each maturity plus monthly change (in bps).
func (h *BondHandler) GetTreasuries(c *gin.Context) {
	key := "treasuries_summary"

	if cached, ok := h.cache.Get(key); ok {
		c.JSON(http.StatusOK, cached)
		return
	}

	// Fetch all maturities concurrently.
	type indexed struct {
		idx     int
		result *models.TreasurySummary
	}
	ch := make(chan indexed, len(maturities))
	var wg sync.WaitGroup
	for i, m := range maturities {
		wg.Add(1)
		go func(idx int, key, label string) {
			defer wg.Done()
			data, err := h.svc.GetTreasuryYield(key, "monthly")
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
			s := models.TreasurySummary{
				Maturity: key,
				Label:    label,
				Yield:    latest,
				Change:   (latest - prev) * 100, // % → bps
			}
			ch <- indexed{idx, &s}
		}(i, m.key, m.label)
	}
	go func() { wg.Wait(); close(ch) }()

	// Preserve maturity order (short → long).
	ordered := make([]*models.TreasurySummary, len(maturities))
	for item := range ch {
		ordered[item.idx] = item.result
	}
	summaries := make([]models.TreasurySummary, 0, len(maturities))
	for _, s := range ordered {
		if s != nil {
			summaries = append(summaries, *s)
		}
	}

	h.cache.Set(key, summaries, 4*time.Hour)
	c.JSON(http.StatusOK, summaries)
}

// GetHistory returns historical yield data for a single maturity.
// Path: /:maturity   Query: ?interval=monthly
func (h *BondHandler) GetHistory(c *gin.Context) {
	maturity := c.Param("maturity")
	interval := c.DefaultQuery("interval", "monthly")
	key := "treasury_history:" + maturity + ":" + interval

	if cached, ok := h.cache.Get(key); ok {
		c.JSON(http.StatusOK, cached)
		return
	}

	data, err := h.svc.GetTreasuryYield(maturity, interval)
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
		return
	}

	h.cache.Set(key, data, 4*time.Hour)
	c.JSON(http.StatusOK, data)
}
