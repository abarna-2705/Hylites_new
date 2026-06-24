import os

# Configuration
ROOT_DIR = "."  # Current directory
REPLACEMENTS = {
    "dev.trackmytrain.in": "dev.trackmytrain.in",
    "suburban.trackmytrain.in": "suburban.trackmytrain.in",
    "hylites.trackmytrain.in": "hylites.trackmytrain.in"
}

# Directories and file extensions to skip
SKIP_DIRS = {".git", "node_modules", ".antigravity", ".well-known", "cgi-bin"}
SKIP_EXTENSIONS = {".zip", ".png", ".jpg", ".jpeg", ".gif", ".ico", ".pdf", ".exe", ".bin"}

def should_skip_content(filename):
    _, ext = os.path.splitext(filename)
    return ext.lower() in SKIP_EXTENSIONS

def replace_content(filepath):
    try:
        # Try UTF-8 first
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except UnicodeDecodeError:
        try:
            # Fallback to latin-1
            with open(filepath, 'r', encoding='latin-1') as f:
                content = f.read()
        except Exception as e:
            print(f"Error reading {filepath}: {e}")
            return False

    original_content = content
    for old, new in REPLACEMENTS.items():
        content = content.replace(old, new)

    if content != original_content:
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        except Exception as e:
            print(f"Error writing {filepath}: {e}")
            return False
    return False

def rename_item(base_path, item_name):
    new_name = item_name
    for old, new in REPLACEMENTS.items():
        new_name = new_name.replace(old, new)
    
    if new_name != item_name:
        old_path = os.path.join(base_path, item_name)
        new_path = os.path.join(base_path, new_name)
        
        # Check if destination already exists
        if os.path.exists(new_path):
            print(f"Cannot rename {old_path} to {new_path}: Destination already exists.")
            return None
        
        try:
            os.rename(old_path, new_path)
            return new_name
        except Exception as e:
            print(f"Error renaming {old_path} to {new_path}: {e}")
            return None
    return item_name

def main():
    import sys
    global ROOT_DIR
    if len(sys.argv) > 1:
        ROOT_DIR = sys.argv[1]
    
    if not os.path.isdir(ROOT_DIR):
        print(f"Error: {ROOT_DIR} is not a valid directory.")
        return

    print(f"Starting replacement process in: {os.path.abspath(ROOT_DIR)}...")
    
    # Pass 1: Content Replacement
    modified_files_count = 0
    for root, dirs, files in os.walk(ROOT_DIR):
        # Skip specified directories
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        
        for file in files:
            if not should_skip_content(file):
                filepath = os.path.join(root, file)
                if replace_content(filepath):
                    print(f"Modified content: {filepath}")
                    modified_files_count += 1

    print(f"\nContent replacement complete. Modified {modified_files_count} files.")

    # Pass 2: Renaming (Bottom-up to handle nested directories)
    renamed_files_count = 0
    renamed_dirs_count = 0
    
    for root, dirs, files in os.walk(ROOT_DIR, topdown=False):
        # Skip specified directories in the walk path
        parts = root.split(os.sep)
        if any(skip in parts for skip in SKIP_DIRS):
            continue

        # Rename files first
        for file in files:
            new_file_name = rename_item(root, file)
            if new_file_name != file:
                print(f"Renamed file: {os.path.join(root, file)} -> {new_file_name}")
                renamed_files_count += 1
        
        # Rename directories
        for d in dirs:
            new_dir_name = rename_item(root, d)
            if new_dir_name != d:
                print(f"Renamed directory: {os.path.join(root, d)} -> {new_dir_name}")
                renamed_dirs_count += 1

    print(f"\nRenaming complete.")
    print(f"Renamed {renamed_files_count} files.")
    print(f"Renamed {renamed_dirs_count} directories.")
    print("\nProcess finished successfully.")

if __name__ == "__main__":
    main()
