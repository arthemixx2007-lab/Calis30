# Render das execuções do Calis30

As poses-base de autoria do Calis30 estão em `poses.json`. `author.py` resolve os ângulos, os apoios, os tempos e a vista do manequim. `render.cc` gera quadros com volumes 3D, iluminação e profundidade. Os arquivos da Forge Motion não são alterados por estas ferramentas.

Requisitos: compilador C++17, Python 3, NumPy, SciPy e Pillow.

    cd tools/motion
    c++ -O3 -std=c++17 render.cc -o render
    python author.py preview
    python author.py final

Para renderizar só um exercício, informe o ID após `preview` ou `final`. Os WebP são gravados em `assets/motion`; exclua o executável e os JPGs de revisão do pacote do site.
