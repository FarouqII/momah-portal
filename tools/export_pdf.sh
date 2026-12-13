#!/bin/bash
f="$1"; b=$(basename "$f" .docx); d=./work_$b; mkdir -p $d
timeout ${T:-700} soffice -env:UserInstallation=file://./lo_$b --headless --convert-to pdf --outdir $d "$f" >./log/$b.log 2>&1
if mv $d/*.pdf ./pdf/$b.pdf 2>/dev/null; then echo "$b ok"; else echo "$b FAIL"; fi
pkill -f "lo_$b" 2>/dev/null; true
