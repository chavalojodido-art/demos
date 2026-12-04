Shared media for roofing and landscaping demo pages.

These files were previously copied into every demo folder, which made the
GitHub Pages artifact ~5.2 GB (over the 1 GB limit) and caused deploy
timeouts. Demos now load assets from here via relative paths
(`../../shared/roofing/` or `../../shared/landscaping/`). Visuals are unchanged.
