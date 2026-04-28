# Practica 2 - Front-End funcional para e-commerce

Proyecto de tienda de vinilos complementado con JavaScript para manipular el DOM, consumir productos con `fetch`, manejar carrito con `sessionStorage` y realizar operaciones CRUD de productos.

## Como ejecutar

Opcion recomendada con servidor local:

```bash
node server.js
```

Despues abre:

```text
http://localhost:3100
```

Tambien puede abrirse con Live Server desde VS Code. En ese caso los productos se leen desde `data/products.json` como respaldo local.

## Funcionalidades incluidas

- Productos cargados dinamicamente con `fetch`.
- Paginacion de 4 productos por pagina.
- Busqueda por nombre, descripcion o categoria.
- Modal para agregar productos al carrito.
- Carrito guardado en `sessionStorage`.
- Edicion de cantidades con botones `+`, `-` e input manual.
- Eliminacion de productos del carrito.
- Calculo automatico del total.
- Generacion de pedidos al presionar `Pagar`.
- Seccion administrativa opcional con CRUD de productos.

## Estructura

```text
practica2_vinilos/
├── index.html
├── shopping-cart.html
├── orders.html
├── server.js
├── package.json
├── css/
│   └── styles.css
├── data/
│   └── products.json
├── js/
│   ├── api.js
│   ├── auth-validation.js
│   ├── cart.js
│   ├── index.js
│   ├── orders.js
│   └── storage.js
└── docs/
    └── reporte-practica2.pdf
```

## Enlace publico

Pendiente de colocar despues de subirlo a una plataforma como GitHub Pages, Netlify o Render.

Sugerencia: si quieres conservar el endpoint `/api/products`, subir a Render o Railway usando `node server.js`. Para GitHub Pages o Netlify estatico, la app funciona con el respaldo de `data/products.json`, pero el CRUD se guarda en `sessionStorage` del navegador.
