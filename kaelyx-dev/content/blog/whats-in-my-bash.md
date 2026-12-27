---
title: "Whats in my bash?"
description: "A short explanation of wsl-kit, my bash commands"
date: 2026-12-27
category: "Tech"
tags: [software, linux, programming]
---

## What is Bash?
To people reading this who are unfamiliar around the Command Line and Linux, Bash, short for **B**orne-**A**gain **Sh**ell, is a popular command-line shell and scripting language for unix-like systems. Used by many Linux distrobutions as their default shell. Shell in this context is just program that reads and runs your commands. W3Schools points out that in [Bash vs. Bash Shell](https://www.w3schools.com/bash/bash_intro.php#:~:text=Shell%20vs.%20Bash%20Shell), Bash is often what people mean by default when they mention a shell.

This will be updated as I change my setup, feel free to keep coming back to see what i've changed.

### The `.bashrc` file
What is this `.bashrc` file? Simply put, this file is the file that `Bash` runs automatically whenever you open a new interactive terminal. This is where you could put scripts you want to run everytime someone opens a new terminal or specific configurations like aliases and functions and PATH variables which are mentioned below.

## WSL Development
My primary development happens in a WSL2 Instance. This is due to other restrictions and needing continual use of a Windows Machine where the friction of Dual-Booting does not  outweigh the benefits it provides. Using WSL2, I can fine tune and easily share / duplicate my WSL2 Instance, allowing for me to mold it more tightly to my development style. One recurring issue I faced was **UNC** (Universal Naming Convention) paths, these parths are designed to point to a shared directory or device on a network using the format `\\server-name\directory\path`. This dictates certain limitations like using `cmd.exe` or `powershell.exe` proxies in the WSL2 Linux Instance while trying to automate certain functionality. Using SMB/Samba across my shares as well as setting WSL2 to mount windows drives in `mnt/*` where `*` is the drive letter means I have greate customisation across how I decide to develop any one project.

## Aliases and functions

### Project Aliases
I keep all my projects in one directory, irrespective of stack or language. To shave approximatly 1 second off navigating to a project, on loading of the `.bashrc` file, I have a loop that reads each project directory in the root projects directory and set them all as an alias to `cd` into that directory. Is it lazy, yes. Is it nice to type the name of a project from anywhere and go to it, also yes. I can ommit from this feature by starting the directory name with an underscore `_`.

```
PROJECT_DIR="/var/projects"
for dir in "$PROJECT_DIR"/*/ ; do
  [ -d "$dir" ] || { echo "  Not a directory, skipping"; continue; }
  dir="${dir%/}"
  dirname=$(basename "$dir")
  [[ "$dirname" == _* ]] && { echo "  Skipping (starts with _)"; continue; }
  if type -t "$dirname" 2>/dev/null | grep -q "^builtin\|^function\|^file$"; then
    continue
  fi
  alias "${dirname}"="cd \"$dir\""
done
```

## wsl-kit

### open
Most projects I keep in wsl, I develop on with Visual Studio Code. As such, I have a *.code-workspace file alongside them that keeps certain project specific plugins and specifies folders so I can hide some of the uglier directory structure. What `open` does, is that it looks in the `cwd` for a `*.code-workspace` file, if it finds one, it opens it via the `VSC` path specified it wsl-kit's configuration file. If it does not find any `*.code-workspace` file, it will open the `cwd` by default anyway.

### windir
`windir` takes the `cwd` and opens `explorer.exe` via `mnt/c` to the `cwd`

### wincmd
`wincmd` is very similar to `windir` but opens `cmd.exe` or `powershell.exe` instead, passing the `ps` or `cmd` prompt alongside will also immediatly invoke the prompt, running without opens the interative CLI.

### browser
`browser` simply opens the users default browser in windows. Passing a `URL` will open the browser to that `URL`.

### weather
Weather is just a silly one, I use it to get the forcast in the terminal.

### utility functions
There are several utility functions include `is_wsl` `silent` `does_command_exist` that all serve to make the output of wsl-kit more concise and more resistant to errors.
 
## Oh My Posh
I use [Oh My Posh](https://ohmyposh.dev) in my console with a custom theme. One that simplifies where I am looking, since most development happens in a project directory.

### Emoji Segment
The root segment shows an emoji depending on where I am in WSL2. 🏠 for `~/`, 📂 for `var/projects` and then environment specific ones such as ☕ for Java and 🐘 for PHP

### Directory Segment
This just shows the directory above `var/projects`, so it just shows the current project I am working in.

### Version Control Segment
Depending on if I am working on Work or Personal projects, this segment will either display the current SVN or GIT Branch I am currently working on respectively.