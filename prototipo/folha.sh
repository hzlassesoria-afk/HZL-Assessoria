#!/bin/bash
# folha.sh saida.jpg colunas largura arquivos... : junta telas numa folha
o=$1;c=$2;w=$3;shift 3;n=0;i=();f="";l="";y="";h=$((w*5/8));for x in "$@";do i+=(-i "$x");f+="[$n]scale=$w:$h[v$n];";l+="[v$n]";y+="$((n%c*w))_$((n/c*h))|";n=$((n+1));done
ffmpeg -v error -y "${i[@]}" -filter_complex "$f${l}xstack=inputs=$n:layout=${y%|}:fill=black" -q:v 2 "$o"
