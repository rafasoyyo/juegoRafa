/** Casillas de las hojas de dibujos del Renacimiento. Lo escribe `sheets.py` (en el proyecto, `mundo-9/arte/`): no se toca a mano. */

export interface SheetDef {
  /** Lado de la casilla, en px de la textura, y casillas por fila. */
  w: number;
  h: number;
  cols: number;
  names: readonly string[];
}

export const SHEETS: Readonly<Record<string, SheetDef>> = {
  objetos: { w: 160, h: 160, cols: 12, names: 'jarra-f jarra-f-i jarra-b jarra-b-i jarra-s jarra-s-i jarra-f-n jarra2-f jarra2-f-i jarra2-b jarra2-b-i jarra2-s jarra2-s-i jarra2-f-n copa-f copa-f-i copa-b copa-b-i copa-s copa-s-i copa-f-n laud-f laud-f-i laud-b laud-b-i laud-s laud-s-i laud-f-n viola-f viola-f-i viola-b viola-b-i viola-s viola-s-i viola-f-n silla-f silla-f-i silla-b silla-b-i silla-s silla-s-i silla-f-n taburete-f taburete-f-i taburete-b taburete-b-i taburete-s taburete-s-i taburete-f-n candil-f candil-f-i candil-b candil-b-i candil-s candil-s-i candil-f-n vela-f vela-f-i vela-b vela-b-i vela-s vela-s-i vela-f-n jarra-p jarra-t jarra2-t copa-t silla-t taburete-t laud-t candil-t'.split(' ') },
  pintura: { w: 168, h: 168, cols: 12, names: 'mancha-y mancha-b mancha-r mancha-g mancha-o mancha-m mancha-w mancha-n mancha-y2 mancha-b2 mancha-r2 mancha-y0 mancha-b0 mancha-r0 mancha-g2 mancha-g0 bote-y bote-b bote-r bote-g bote-o bote-m bote-w bote-n signo-mas signo-igual signo-flecha signo-giro signo-hueco tela-azul-1 tela-azul-2 tela-azul-3 tela-azul-4 tela-azul-5 tela-rojo-1 tela-rojo-2 tela-rojo-3 tela-rojo-4 tela-rojo-5 tela-verde-1 tela-verde-2 tela-verde-3 tela-verde-4 tela-verde-5 tono-azul-clara tono-azul-oscura tono-rojo-clara tono-rojo-oscura tono-verde-clara tono-verde-oscura'.split(' ') },
  cuadros: { w: 224, h: 180, cols: 7, names: 'cuadro-y cuadro-b cuadro-r cuadro-g cuadro-o cuadro-m cuadro-y2 cuadro-b2 cuadro-r2 cuadro-y0 cuadro-b0 cuadro-r0 cuadro-g2 cuadro-g0'.split(' ') },
  maquinas: { w: 176, h: 160, cols: 11, names: 's-1-t-0 p-1-t-0 n-1-t-0 o-1-t-0 s-1-t-1 p-1-t-1 n-1-t-1 o-1-t-1 s-1-r-0 p-1-r-0 n-1-r-0 o-1-r-0 s-1-r-1 p-1-r-1 n-1-r-1 o-1-r-1 s-1-f-0 p-1-f-0 n-1-f-0 o-1-f-0 s-1-f-1 p-1-f-1 n-1-f-1 o-1-f-1 s-2-t-0 p-2-t-0 n-2-t-0 o-2-t-0 s-2-t-1 p-2-t-1 n-2-t-1 o-2-t-1 s-2-r-0 p-2-r-0 n-2-r-0 o-2-r-0 s-2-r-1 p-2-r-1 n-2-r-1 o-2-r-1 s-2-f-0 p-2-f-0 n-2-f-0 o-2-f-0 s-2-f-1 p-2-f-1 n-2-f-1 o-2-f-1 t-t t-r t-f f-1 f-2 pieza-rueda pieza-rueda-i pieza-engranaje pieza-engranaje-i pieza-ala pieza-ala-i pieza-helice pieza-helice-i pieza-cola pieza-cola-i pieza-polea pieza-polea-i'.split(' ') },
  retratos: { w: 160, h: 168, cols: 8, names: 'cara-a-00 perfil-a-00 cara-a-01 perfil-a-01 cara-a-10 perfil-a-10 cara-a-11 perfil-a-11 gesto-a-risa gesto-a-susto gesto-a-enfado falta-a-mouth falta-a-nose falta-a-eye cara-b-00 perfil-b-00 cara-b-01 perfil-b-01 cara-b-10 perfil-b-10 cara-b-11 perfil-b-11 gesto-b-risa gesto-b-susto gesto-b-enfado falta-b-mouth falta-b-nose falta-b-eye parte-mouth parte-nose parte-eye'.split(' ') },
  vistas: { w: 168, h: 168, cols: 12, names: 'torre casa cupula pozo arbol molino torre-n casa-n cupula-n pozo-n arbol-n molino-n torre-t casa-t pozo-t arbol-t cupula-t azulejo-a azulejo-b azulejo-c azulejo-d azulejo-e azulejo-f azulejo-g azulejo-h mariposa-0 mariposa-1 mariposa-2 mariposa-3 fachada-010 fachada-011 fachada-020 fachada-021 fachada-110 fachada-111 fachada-120 fachada-121 cuerpo ventana barco-dd barco-di barco-id barco-ii lejos-10 cerca-10 lejos-11 cerca-11 lejos-20 cerca-20 lejos-21 cerca-21 carro puesto lampara sombra-izq sombra-der sombra-corta fox lalo inventora pintor cu-sol cu-nube cu-pajaro cu-cipres cu-casa cu-puerta-a cu-puerta-b cu-bandera cu-flor'.split(' ') },
  planos: { w: 437, h: 302, cols: 2, names: 'sin-rueda sin-ala sin-cola hoja'.split(' ') },
  paginas: { w: 168, h: 168, cols: 5, names: 'dibujo-1 dibujo-2 dibujo-3 dibujo-4 dibujo-5 dibujo-6 dibujo-7 dibujo-8 dibujo-9 dibujo-10 dibujo-11 dibujo-12 hoja engranaje reloj'.split(' ') },
};
