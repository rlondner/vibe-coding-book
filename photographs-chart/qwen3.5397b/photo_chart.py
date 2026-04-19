import matplotlib.pyplot as plt
import numpy as np

# Define 5-year intervals for the last 50 years (1976-2025)
intervals = [
    "1976-1980",
    "1981-1985",
    "1986-1990",
    "1991-1995",
    "1996-2000",
    "2001-2005",
    "2006-2010",
    "2011-2015",
    "2016-2020",
    "2021-2025"
]

# Estimated number of photographs taken (in millions)
# Reflecting growth from film to digital to smartphone era
photos_estimated = [
    150,   # 1976-1980: Film photography era
    200,   # 1981-1985: Film photography growth
    280,   # 1986-1990: Late film era
    400,   # 1991-1995: Early digital cameras emerge
    650,   # 1996-2000: Digital photography begins
    1200,  # 2001-2005: Digital cameras become mainstream
    2500,  # 2006-2010: Camera phones appear
    5000,  # 2011-2015: Smartphone photography boom
    8000,  # 2016-2020: Social media era
    12000  # 2021-2025: AI-enhanced smartphone cameras
]

# Create the bar chart
fig, ax = plt.subplots(figsize=(12, 7))

# Create bars with a color gradient
colors = plt.cm.Blues(np.linspace(0.4, 0.9, len(intervals)))
bars = ax.bar(intervals, photos_estimated, color=colors, edgecolor='navy', linewidth=1.2)

# Customize the chart
ax.set_xlabel('Year Interval', fontsize=12, fontweight='bold')
ax.set_ylabel('Number of Photographs (millions)', fontsize=12, fontweight='bold')
ax.set_title('Estimated Photographs Taken by 5-Year Intervals (1976-2025)',
             fontsize=14, fontweight='bold', pad=15)

# Rotate x-axis labels for better readability
plt.xticks(rotation=45, ha='right')

# Add value labels on top of each bar
for bar, value in zip(bars, photos_estimated):
    height = bar.get_height()
    ax.annotate(f'{value:,}',
                xy=(bar.get_x() + bar.get_width() / 2, height),
                xytext=(0, 3),
                textcoords="offset points",
                ha='center', va='bottom',
                fontsize=9, fontweight='bold')

# Add grid lines for better readability
ax.yaxis.grid(True, linestyle='--', alpha=0.7)
ax.set_axisbelow(True)

# Adjust layout to prevent label cutoff
plt.tight_layout()

# Save the chart
plt.savefig('photograph_chart.png', dpi=150, bbox_inches='tight')
plt.savefig('photograph_chart.pdf', bbox_inches='tight')

# Display the chart
plt.show()

print("Chart saved as 'photograph_chart.png' and 'photograph_chart.pdf'")
print(f"\nData Summary:")
print(f"{'Interval':<12} {'Photos (millions)':>18}")
print("-" * 32)
for interval, count in zip(intervals, photos_estimated):
    print(f"{interval:<12} {count:>18,}")
