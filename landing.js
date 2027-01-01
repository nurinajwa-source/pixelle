// Preserve old bookmarks after moving the photobooth into its own page.
if(location.hash==='#photobooth'||location.hash==='#frames'){
  location.replace('./photobooth.html'+location.hash);
}

if(location.hash==='#create'){location.replace('./create.html');}
