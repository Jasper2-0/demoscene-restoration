# zilog — sweep (section-audit-20260920)

38 samples, step 2s, against `productions/zilog/work/reference/zilog_ref.mkv`
median r **0.9804**, median RMSE **15.59**, total reachable gain **0.06** (3/4 parts saturated)

## Issues

_none above threshold._

## Parts, most reachable error first

| part | samples | median r | ceiling | headroom | median RMSE | mean ours | mean ref |
|---|--:|--:|--:|--:|--:|--:|--:|
| section-03 | 9 | 0.855 | 0.903 | -0.048 | 40.2 | 92.5 | 89.3 |
| section-01 | 8 | 0.920 | 0.928 | -0.007 | 19.3 | 17.7 | 16.4 |
| section-02 | 15 | 0.992 | 0.997 | -0.005 | 6.2 | 137.2 | 134.4 |
| section-06 | 6 | 0.988 | 0.957 | +0.030 | 15.6 | 144.3 | 142.5 |

## Worst samples

| part | local | capture | r | RMSE |
|---|--:|--:|--:|--:|
| section-03 | 5.351667s | 53.716667s | 0.687 | 61.1 |
| section-03 | 7.418333s | 55.783333s | 0.708 | 58.1 |
| section-01 | 7.59s | 7.65s | 0.813 | 25.4 |
| section-01 | 16.056667s | 16.116667s | 0.823 | 24.1 |
| section-03 | 9.518333s | 57.883333s | 0.827 | 44.6 |
| section-03 | 17.818333s | 66.183333s | 0.836 | 43.0 |
| section-01 | 3.356667s | 3.416667s | 0.847 | 12.2 |
| section-03 | 11.585s | 59.95s | 0.855 | 40.2 |
| section-03 | 3.285s | 51.65s | 0.879 | 38.2 |
| section-03 | 15.751667s | 64.116667s | 0.887 | 35.9 |
| section-02 | 3.245s | 20.55s | 0.889 | 36.1 |
| section-03 | 13.651667s | 62.016667s | 0.913 | 31.8 |

_worst-section-audit-20260920.png_ shows these twelve, ours above the reference.
