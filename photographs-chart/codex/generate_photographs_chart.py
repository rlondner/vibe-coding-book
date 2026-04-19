from pathlib import Path

# Yearly anchor points in billions of photos.
# Sources are documented in README.md.
YEARLY_ANCHORS_BILLIONS = {
    1970: 10,
    1980: 25,
    1990: 57,
    1999: 80,
    2010: 350,
    2011: 380,
    2013: 660,
    2014: 880,
    2015: 1000,
    2016: 1100,
    2017: 1200,
    2018: 1330,
    2019: 1440,
    2020: 1150,
    2021: 1200,
    2022: 1710,
    2023: 1810,
    2024: 1940,
    2025: 2100,
}

INTERVALS = [
    (1976, 1980),
    (1981, 1985),
    (1986, 1990),
    (1991, 1995),
    (1996, 2000),
    (2001, 2005),
    (2006, 2010),
    (2011, 2015),
    (2016, 2020),
    (2021, 2025),
]


def interpolate_year_value(year: int) -> float:
    if year in YEARLY_ANCHORS_BILLIONS:
        return float(YEARLY_ANCHORS_BILLIONS[year])

    years = sorted(YEARLY_ANCHORS_BILLIONS)
    lower = max((y for y in years if y < year), default=None)
    upper = min((y for y in years if y > year), default=None)
    if lower is None or upper is None:
        raise ValueError(f"No anchor range available to interpolate year {year}")

    lower_val = YEARLY_ANCHORS_BILLIONS[lower]
    upper_val = YEARLY_ANCHORS_BILLIONS[upper]
    ratio = (year - lower) / (upper - lower)
    return float(lower_val + (upper_val - lower_val) * ratio)


def build_interval_data():
    interval_data = []
    for start, end in INTERVALS:
        total = sum(interpolate_year_value(year) for year in range(start, end + 1))
        interval_data.append((f"{start}-{end}", round(total)))
    return interval_data


data = build_interval_data()

width, height = 1200, 760
margin_left, margin_right = 110, 50
margin_top, margin_bottom = 80, 140
plot_width = width - margin_left - margin_right
plot_height = height - margin_top - margin_bottom

max_value = max(v for _, v in data)
bar_count = len(data)
bar_gap = 18
bar_width = (plot_width - bar_gap * (bar_count + 1)) / bar_count

background = "#f5f7fb"
axis_color = "#1f2937"
grid_color = "#d8dfeb"
bar_color = "#2563eb"
label_color = "#111827"
subtitle_color = "#4b5563"

parts = []
parts.append(f"<svg xmlns='http://www.w3.org/2000/svg' width='{width}' height='{height}' viewBox='0 0 {width} {height}'>")
parts.append(f"<rect x='0' y='0' width='{width}' height='{height}' fill='{background}'/>")

# Title and subtitle
parts.append(
    "<text x='110' y='42' font-family='Segoe UI, Arial, sans-serif' font-size='30' font-weight='700' fill='#0f172a'>"
    "Estimated Photographs Taken (Last 50 Years)"
    "</text>"
)
parts.append(
    "<text x='110' y='68' font-family='Segoe UI, Arial, sans-serif' font-size='16' fill='#334155'>"
    "5-year intervals from cited yearly anchors (linear interpolation), values in billions"
    "</text>"
)

# Plot area border
parts.append(
    f"<rect x='{margin_left}' y='{margin_top}' width='{plot_width}' height='{plot_height}' fill='white' stroke='#e5e7eb'/>"
)

# Y-axis grid lines and labels
steps = 9
for i in range(steps + 1):
    value = max_value * i / steps
    y = margin_top + plot_height - (value / max_value) * plot_height
    parts.append(
        f"<line x1='{margin_left}' y1='{y:.2f}' x2='{margin_left + plot_width}' y2='{y:.2f}' stroke='{grid_color}' stroke-width='1'/>"
    )
    parts.append(
        f"<text x='{margin_left - 12}' y='{y + 5:.2f}' text-anchor='end' font-family='Segoe UI, Arial, sans-serif' font-size='13' fill='{subtitle_color}'>"
        f"{int(value):,}"
        "</text>"
    )

# Axes
parts.append(
    f"<line x1='{margin_left}' y1='{margin_top + plot_height}' x2='{margin_left + plot_width}' y2='{margin_top + plot_height}' stroke='{axis_color}' stroke-width='2'/>"
)
parts.append(
    f"<line x1='{margin_left}' y1='{margin_top}' x2='{margin_left}' y2='{margin_top + plot_height}' stroke='{axis_color}' stroke-width='2'/>"
)

# Bars and labels
for idx, (label, value) in enumerate(data):
    x = margin_left + bar_gap + idx * (bar_width + bar_gap)
    bar_h = (value / max_value) * plot_height
    y = margin_top + plot_height - bar_h

    parts.append(
        f"<rect x='{x:.2f}' y='{y:.2f}' width='{bar_width:.2f}' height='{bar_h:.2f}' fill='{bar_color}' rx='4'/>"
    )
    parts.append(
        f"<text x='{x + bar_width / 2:.2f}' y='{y - 8:.2f}' text-anchor='middle' font-family='Segoe UI, Arial, sans-serif' font-size='12' fill='{label_color}'>"
        f"{value:,}"
        "</text>"
    )
    parts.append(
        f"<text x='{x + bar_width / 2:.2f}' y='{margin_top + plot_height + 24}' text-anchor='middle' font-family='Segoe UI, Arial, sans-serif' font-size='12' fill='{label_color}'>"
        f"{label}"
        "</text>"
    )

# Axis labels
parts.append(
    f"<text x='{margin_left + plot_width / 2:.2f}' y='{height - 45}' text-anchor='middle' font-family='Segoe UI, Arial, sans-serif' font-size='15' fill='{label_color}'>"
    "5-Year Interval"
    "</text>"
)
parts.append(
    f"<text x='28' y='{margin_top + plot_height / 2:.2f}' transform='rotate(-90 28,{margin_top + plot_height / 2:.2f})' text-anchor='middle' font-family='Segoe UI, Arial, sans-serif' font-size='15' fill='{label_color}'>"
    "Estimated Photographs (Billions)"
    "</text>"
)

parts.append("</svg>")

output = Path("photographs_5year_intervals.svg")
output.write_text("\n".join(parts), encoding="utf-8")
print(f"Wrote {output.resolve()}")
