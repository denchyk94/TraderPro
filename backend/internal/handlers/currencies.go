package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/traderpro/backend/internal/cache"
	"github.com/traderpro/backend/internal/services"
)

type CurrencyHandler struct {
	svc   *services.FrankfurterService
	cache *cache.Cache
}

func NewCurrencyHandler(svc *services.FrankfurterService, c *cache.Cache) *CurrencyHandler {
	return &CurrencyHandler{svc: svc, cache: c}
}

// GetRates returns latest exchange rates for a base currency.
// Query: ?base=USD (default USD)
func (h *CurrencyHandler) GetRates(c *gin.Context) {
	base := c.DefaultQuery("base", "USD")
	key := "rates:" + base

	if cached, ok := h.cache.Get(key); ok {
		c.JSON(http.StatusOK, cached)
		return
	}

	data, err := h.svc.GetLatestRates(base)
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
		return
	}

	h.cache.Set(key, data, time.Hour)
	c.JSON(http.StatusOK, data)
}

// GetHistory returns historical rates between two currencies.
// Query: ?base=USD&target=EUR&period=1m (periods: 7d,1m,3m,6m,1y,3y)
func (h *CurrencyHandler) GetHistory(c *gin.Context) {
	base := c.DefaultQuery("base", "USD")
	target := c.DefaultQuery("target", "EUR")
	period := c.DefaultQuery("period", "1m")
	key := "history:" + base + ":" + target + ":" + period

	if cached, ok := h.cache.Get(key); ok {
		c.JSON(http.StatusOK, cached)
		return
	}

	data, err := h.svc.GetHistory(base, target, period)
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
		return
	}

	h.cache.Set(key, data, time.Hour)
	c.JSON(http.StatusOK, data)
}

// GetList returns the list of supported currencies.
func (h *CurrencyHandler) GetList(c *gin.Context) {
	key := "currency_list"

	if cached, ok := h.cache.Get(key); ok {
		c.JSON(http.StatusOK, cached)
		return
	}

	data, err := h.svc.GetCurrencyList()
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
		return
	}

	h.cache.Set(key, data, 24*time.Hour)
	c.JSON(http.StatusOK, data)
}
