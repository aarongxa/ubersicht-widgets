#!/usr/bin/env bash
# Bash script to copy files or directories to the ubersicht widgets directory

# Get the directory of the script
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Copy the files or directories to the ubersicht widgets directory
cp -r $DIR/* "/Users/$(whoami)/Library/Application Support/Übersicht/widgets/"

