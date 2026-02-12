## Packages
(none needed)

## Notes
Uses existing shadcn/ui + react-hook-form already installed.
Assumes backend persists requests when /api/enrollment/check is called, but UI also includes an explicit “Save to Log” action that POSTs /api/enrollment/requests.
GPA is displayed as a 0–4 float in UI; saved request schema stores gpa_x100 as integer (gpa*100).
