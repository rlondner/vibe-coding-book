# Photographs Chart

This project generates an SVG bar chart of estimated photographs taken worldwide in 5-year intervals over the last 50 years (`1976-1980` through `2021-2025`).

## Files

- `generate_photographs_chart.py`: builds the chart and writes SVG output.
- `photographs_5year_intervals.svg`: generated chart image.
- `requirements.txt`: dependencies (none outside Python standard library).

## How the Script Works

1. Loads yearly anchor values (billions of photos) in `YEARLY_ANCHORS_BILLIONS`.
2. Uses linear interpolation for missing years between anchor points.
3. Sums yearly values into 5-year buckets.
4. Renders and writes `photographs_5year_intervals.svg`.

## Source-Backed Anchor Data

The script now uses the following source-backed yearly anchors:

- `1970: 10`, `1980: 25`, `1990: 57`, `1999: 80`, `2010: 350`, `2011: 380`  
  Source: PhotoSecrets, "How Many Digital Photos Are Taken Every Day?"  
  Link: https://www.photosecrets.com/how-many-digital-photos-are-taken-every-day/
- `2013: 660`, `2014: 880`, `2015: 1000`, `2016: 1100`, `2017: 1200`, `2018: 1330`, `2019: 1440`, `2020: 1150`, `2021: 1200`, `2022: 1710`, `2023: 1810`, `2024: 1940`, `2025: 2100`  
  Source: Photutorial, "How Many Photos Are Taken Every Day? (2025 Data)"  
  Link: https://photutorial.com/photos-statistics/

## Derived 5-Year Interval Totals Used in Chart

Values below are in billions, computed from source-backed yearly anchors plus linear interpolation for missing years:

- `1976-1980: 110`
- `1981-1985: 173`
- `1986-1990: 253`
- `1991-1995: 323`
- `1996-2000: 409`
- `2001-2005: 891`
- `2006-2010: 1505`
- `2011-2015: 3440`
- `2016-2020: 6220`
- `2021-2025: 8760`

## Notes on Methodology

- Values are estimates from published industry/statistics articles.
- For years without a direct anchor value, the script applies straight-line interpolation between the nearest surrounding source-backed years.
- This keeps the interval totals reproducible and traceable to linked sources while avoiding unsourced manual bucket totals.

## How to Run

From this folder:

```powershell
python generate_photographs_chart.py
```

Output:

- `photographs_5year_intervals.svg` (created or overwritten).
