import re
from bs4 import BeautifulSoup

<<<<<<< HEAD
html_file = "/www/wwwroot/hylite.localhost/work/trainTrack.html"
=======
html_file = "/www/wwwroot/hylite.localhost/work/trainTrack.php"
>>>>>>> old-repo/main
css_file = "/www/wwwroot/hylite.localhost/work/assets/css/trainTrack.css"

with open(html_file, 'r') as f:
    html = f.read()

soup = BeautifulSoup(html, 'html.parser')

# We'll map exact "style" attributes to new class names or merge into existing ones if possible
style_to_class = {
    # Sticky header wrapper
    "position: sticky; top: -1px; z-index: 1030; background: #fff; width: 100%; align-self: flex-start; box-shadow: 0 2px 10px rgba(0,0,0,0.05);": "tracker-sticky-header",
    "position: relative; z-index: auto;": "tracker-app-header-override",
    "background-color: var(--bg-mobile); padding: 12px 15px; border-bottom: 1px solid #eee;": "tracker-sub-header",
    "display: flex; justify-content: center; align-items: center; gap: 15px; margin-bottom: 15px;": "tracker-train-info",
    "color: blue; font-weight: 700; font-size: 15px; white-space: nowrap;": "train-ident-box",
    "color: blue; font-weight: 700; font-size: 15px; display: flex; align-items: center; gap: 5px; white-space: nowrap;": "train-route-box",
    "font-size: 12px;": "train-route-arrow",
    "background: #fff; border: 1px solid #f0f0f0; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.08); color: #b81c81; flex-shrink: 0; cursor: pointer;": "tracker-share-btn",
    "display: flex; justify-content: space-between; align-items: center; font-size: 13px;": "tracker-status-row",
    "color: #dc2626; font-weight: 700; background: #fee2e2; padding: 4px 8px; border-radius: 6px;": "tracker-delay-status",
    "color: blue; font-weight: 800; font-size: 14px;": "tracker-today-date",
    "color: #555;": "tracker-last-updated",
    "color:#333;": "tracker-last-updated-time",
    "position:fixed; z-index: 2000; top:50%; left:50%; transform:translate(-50%, -50%); background:#fff; padding:20px; border-radius:10px; box-shadow:0 0 10px rgba(0,0,0,0.5);": "share-modal-container",
    "margin-bottom: 15px; color: var(--primary-color);": "share-modal-title",
    "display:flex; justify-content:space-around; margin-bottom:15px;": "share-options-grid-override",
    "text-align:center;": "text-center",
    "color: #25D366; display:block;": "share-whatsapp-icon",
    "color: #64748b; display:block;": "share-link-icon",
    "background:#eee;": "share-close-btn",
    "position:fixed; inset:0; background:rgba(0,0,0,0.5); z-index: 1000;": "share-overlay-override",
    "background-color:#bc0000; color:#fff; padding:6px; text-align:center;": "tracker-message-container",
    "display:flex; justify-content:space-between; background:#fff; padding:10px 14px 5px 65px; border-bottom:1px solid #ddd; font-weight:bold; font-size:13px; color:#555;": "tracker-arrival-departure",
    "padding:20px 10px 100px 0; position:relative; background:#fff; flex: 1;": "main-route-container",
    "position:relative; padding-left:3.5rem; margin-bottom:2rem;": "tracker-timeline-wrapper",
    "position:absolute; left:30px; top:-1px; width:8px; background:var(--line-color); bottom:0; z-index:0;": "tracker-track-line",
    "position:absolute; left:18px; width:32px; height:32px; background:#3b82f6; border:2px solid #fff; border-radius:50%; display:flex; align-items:center; justify-content:center; z-index:10; box-shadow:0 2px 8px rgba(177,31,129,0.5); transition:top 1s linear;": "tracker-train-marker",
    "color:#fff; font-size:14px;": "train-icon-color",
    "position:absolute; left:40px; top:50%; transform:translateY(-50%); background:#286501; color:#fff; padding:4px 10px; border-radius:4px; font-size:0.9rem; white-space:nowrap;": "tracker-train-popup",
    "display:flex; flex-direction:column; gap:2rem;": "tracker-stations-list",
    "position:fixed; bottom:0; left:50%; transform:translateX(-50%); width:100%; max-width:480px; height:100%; pointer-events:none; z-index:900;": "fab-wrapper-refresh",
    "background:#fff; border:1px solid #cbd5e1; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 10px rgba(0,0,0,0.1); position:absolute; bottom:80px; left:50%; transform:translateX(-50%); pointer-events:auto; z-index:10;": "tracker-refresh-btn",
    "color: #64748b;": "text-muted",
    "position:fixed; bottom:0; left:50%; transform:translateX(-50%); width:100%; max-width:480px; height:100%; pointer-events:none; z-index:1000; overflow-x:hidden;": "fab-wrapper-gps",
    "position:absolute; right:15px; bottom:80px; display:flex; align-items:center;": "gps-action-container",
    "background:#fff; padding:8px 12px; border-radius:30px; box-shadow:0 4px 12px rgba(0,0,0,0.15); display:flex; align-items:center; gap:12px; border:1px solid #e2e8f0; pointer-events:auto; position:absolute; right:0; white-space:nowrap;": "tracker-gps-panel",
    "font-size:0.9rem; font-weight:600; color:#334155;": "tracker-panel-label",
    "position:relative; display:inline-block; width:40px; height:22px; margin:0;": "tracker-switch",
    "opacity:0; width:0; height:0; position:absolute;": "tracker-switch-input",
    "position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background-color:#ccc; transition:.4s; border-radius:34px;": "tracker-slider",
    "position:absolute; height:16px; width:16px; left:3px; bottom:3px; background-color:#fff; transition:.4s; border-radius:50%;": "tracker-slider-dot",
    "background:none; border:none; color:#94a3b8; font-size:1rem; cursor:pointer; display:flex; align-items:center;": "tracker-close-panel-btn",
    "width:48px; height:48px; background:var(--primary-color); color:#fff; border:none; border-radius:50%; box-shadow:0 4px 12px rgba(0,0,0,0.2); pointer-events:auto; cursor:pointer; display:flex; justify-content:center; align-items:center; position:relative; z-index:2; transition: opacity 0.3s;": "tracker-gps-fab",
    "font-size: 18px;": "tracker-gps-icon",
    "position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.5); align-items:center; justify-content:center; z-index:2000;": "tracker-dest-overlay",
    "background:#fff; padding:20px; border-radius:12px; text-align:center; width:80%; max-width:320px; box-shadow:0 4px 12px rgba(0,0,0,0.2);": "tracker-dest-content",
    "font-size:1.1rem; color:#334155; margin-bottom:20px; font-weight:600;": "tracker-dest-msg",
    "display:flex; gap:10px; justify-content:center;": "tracker-dest-actions",
    "background:#eee; color:#333; border:none; padding:8px 16px; border-radius:6px;": "tracker-dest-cancel",
    "background:var(--primary-color); color:#fff; border:none; padding:8px 16px; border-radius:6px;": "tracker-dest-confirm",
    "background:#dc2626; color:#fff; display:none; border:none; padding:8px 16px; border-radius:6px;": "tracker-dest-clear",
    "flex:1; margin-left: 10px;": "flex-1 ml-10"
}

# Add any additional hardcoded cleanup
# Let's find dynamically ALL style components
new_css_rules = []

all_elements = soup.find_all(style=True)
count = 0
for el in all_elements:
    stl = el.get('style').strip().replace("\n", " ")
    # Clean up multiple whitespaces
    stl = re.sub(' +', ' ', stl)
    
    # Let's see if we have a match
    match_class = None
    for k, v in style_to_class.items():
        if k == stl or k.replace(" ", "") == stl.replace(" ", ""):
            match_class = v
            break
            
    if not match_class:
        # Create a new generic class
        count += 1
        match_class = f"extracted-style-track-{count}"
        if el.get('id'):
            match_class = el.get('id') + "-style"
            
        style_to_class[stl] = match_class
        
    cls = el.get('class', [])
    if match_class not in cls:
        cls.append(match_class)
    el['class'] = cls
    del el['style']
    
    new_css_rules.append(f".{match_class} {{\n    {stl}\n}}\n")

# deduplicate
new_css_rules = list(dict.fromkeys(new_css_rules))

if new_css_rules:
    with open(css_file, 'a') as f:
        f.write("\n/* --- Extracted Inline Styles --- */\n")
        f.write("\n".join(new_css_rules))

# Remove the <style> block from inside HTML since it should be in CSS
for style_tag in soup.find_all('style'):
    if "/* Specific fix for inline switch" in style_tag.text:
        with open(css_file, 'a') as f:
            f.write("\n/* --- Inline Switch Fixes Extracted --- */\n")
            f.write(style_tag.text)
        style_tag.extract()

with open(html_file, 'w') as f:
    f.write(str(soup))

print("Migrated successfully. Count of elements:", len(all_elements))
