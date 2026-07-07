package models

// DataPoint is a generic time-value pair used across all market data
type DataPoint struct {
	Date  string  `json:"date"`
	Value float64 `json:"value"`
}

// ---------- Currency models ----------

type CurrencyRates struct {
	Base  string             `json:"base"`
	Date  string             `json:"date"`
	Rates map[string]float64 `json:"rates"`
}

type CurrencyHistory struct {
	Base   string      `json:"base"`
	Target string      `json:"target"`
	Period string      `json:"period"`
	Data   []DataPoint `json:"data"`
}

type CurrencyList struct {
	Currencies map[string]string `json:"currencies"`
}

// ---------- Commodity models ----------

type CommodityInfo struct {
	Symbol   string `json:"symbol"`
	Name     string `json:"name"`
	Category string `json:"category"`
	Unit     string `json:"unit"`
	// "commodity" uses Alpha Vantage commodity function; "fx" uses FX_MONTHLY
	DataType string `json:"-"`
}

type CommodityData struct {
	Symbol   string      `json:"symbol"`
	Name     string      `json:"name"`
	Category string      `json:"category"`
	Unit     string      `json:"unit"`
	Interval string      `json:"interval"`
	Data     []DataPoint `json:"data"`
}

type CommoditySummary struct {
	Symbol   string  `json:"symbol"`
	Name     string  `json:"name"`
	Category string  `json:"category"`
	Unit     string  `json:"unit"`
	Price    float64 `json:"price"`
	Change   float64 `json:"change_pct"`
}

// ---------- Bond / Treasury models ----------

type TreasuryData struct {
	Maturity string      `json:"maturity"`
	Name     string      `json:"name"`
	Unit     string      `json:"unit"`
	Data     []DataPoint `json:"data"`
}

type TreasurySummary struct {
	Maturity string  `json:"maturity"`
	Label    string  `json:"label"`
	Yield    float64 `json:"yield"`
	Change   float64 `json:"change_bps"`
}
