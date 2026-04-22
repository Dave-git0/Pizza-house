const PIZZAHOUSE_DEMO_DATA = {
  users: [
    { id: 1, name: 'Administrador Pizza House', email: 'admin@demo.com', password: 'admin123', role: 'Administrador' },
    { id: 2, name: 'Laura Cajera', email: 'mesera@demo.com', password: 'mesera123', role: 'Mesera' }
  ],

  menu: [
    {
      id: 101,
      name: 'Pizza Pepperoni Personal',
      category: 'Pizzas',
      price: 22000,
      prepTime: '15 min',
      description: 'Pizza personal con salsa napolitana, mozzarella y pepperoni.'
    },
    {
      id: 102,
      name: 'Pizza Hawaiana Mediana',
      category: 'Pizzas',
      price: 36000,
      prepTime: '18 min',
      description: 'Jamón, piña y mezcla de quesos gratinados.'
    },
    {
      id: 103,
      name: 'Pizza Suprema Familiar',
      category: 'Pizzas',
      price: 52000,
      prepTime: '22 min',
      description: 'Pepperoni, jamón, champiñones, pimentón y cebolla.'
    },
    {
      id: 104,
      name: 'Pan de Ajo',
      category: 'Entradas',
      price: 12000,
      prepTime: '8 min',
      description: 'Pan horneado con mantequilla de ajo y queso.'
    },
    {
      id: 105,
      name: 'Gaseosa 1.5L',
      category: 'Bebidas',
      price: 9000,
      prepTime: '2 min',
      description: 'Bebida fría para acompañar cualquier pedido.'
    },
    {
      id: 106,
      name: 'Lasagna Mixta',
      category: 'Especiales',
      price: 28000,
      prepTime: '20 min',
      description: 'Lasagna de carne y pollo con salsa gratinada.'
    },
    {
      id: 107,
      name: 'Brownie con Helado',
      category: 'Postres',
      price: 14000,
      prepTime: '5 min',
      description: 'Brownie caliente acompañado de helado de vainilla.'
    },
    {
      id: 108,
      name: 'Combo Familiar',
      category: 'Promociones',
      price: 69000,
      prepTime: '25 min',
      description: 'Pizza familiar + pan de ajo + gaseosa 1.5L.'
    }
  ],

  tables: [
    { id: 1, name: 'Mesa 1', seats: 4, status: 'libre', waiter: 'Laura', currentOrderId: null },
    { id: 2, name: 'Mesa 2', seats: 2, status: 'ocupada', waiter: 'Camilo', currentOrderId: 5002 },
    { id: 3, name: 'Mesa 3', seats: 6, status: 'libre', waiter: 'Laura', currentOrderId: null },
    { id: 4, name: 'Mesa 4', seats: 4, status: 'en espera', waiter: 'Sofía', currentOrderId: 5003 },
    { id: 5, name: 'Mesa 5', seats: 8, status: 'libre', waiter: 'Camilo', currentOrderId: null },
    { id: 6, name: 'Mesa 6', seats: 2, status: 'listo', waiter: 'Laura', currentOrderId: 5001 },
    { id: 7, name: 'Mesa 7', seats: 4, status: 'libre', waiter: 'Sofía', currentOrderId: null },
    { id: 8, name: 'Mesa 8', seats: 4, status: 'pagado', waiter: 'Camilo', currentOrderId: null }
  ],

  orders: [
    {
      id: 5001,
      tableId: 6,
      tableName: 'Mesa 6',
      waiter: 'Laura',
      status: 'listo',
      createdAt: '2026-04-21 11:30',
      sentToKitchenAt: '2026-04-21 11:35',
      paidAt: null,
      items: [
        { menuId: 101, name: 'Pizza Pepperoni Personal', qty: 1, price: 22000 },
        { menuId: 105, name: 'Gaseosa 1.5L', qty: 1, price: 9000 }
      ]
    },

    {
      id: 5002,
      tableId: 2,
      tableName: 'Mesa 2',
      waiter: 'Camilo',
      status: 'en cocina',
      createdAt: '2026-04-21 12:05',
      sentToKitchenAt: '2026-04-21 12:10',
      paidAt: null,
      items: [
        { menuId: 102, name: 'Pizza Hawaiana Mediana', qty: 1, price: 36000 },
        { menuId: 104, name: 'Pan de Ajo', qty: 1, price: 12000 }
      ]
    },

    {
      id: 5003,
      tableId: 4,
      tableName: 'Mesa 4',
      waiter: 'Sofía',
      status: 'abierto',
      createdAt: '2026-04-21 12:20',
      sentToKitchenAt: null,
      paidAt: null,
      items: [
        { menuId: 106, name: 'Lasagna Mixta', qty: 2, price: 28000 }
      ]
    },

    {
      id: 5000,
      tableId: 8,
      tableName: 'Mesa 8',
      waiter: 'Camilo',
      status: 'pagado',
      createdAt: '2026-04-21 10:10',
      sentToKitchenAt: '2026-04-21 10:15',
      paidAt: '2026-04-21 10:55',
      items: [
        { menuId: 108, name: 'Combo Familiar', qty: 1, price: 69000 },
        { menuId: 107, name: 'Brownie con Helado', qty: 2, price: 14000 }
      ]
    }
  ],

  purchases: [
    {
      id: 9001,
      date: '2026-04-21',
      item: 'Queso mozzarella',
      supplier: 'Lácteos del Valle',
      qty: 8,
      unitPrice: 24000,
      note: 'Reposición de cocina'
    },
    {
      id: 9002,
      date: '2026-04-21',
      item: 'Harina especial pizza',
      supplier: 'Molinos Premium',
      qty: 12,
      unitPrice: 14000,
      note: 'Producción semanal'
    },
    {
      id: 9003,
      date: '2026-04-20',
      item: 'Pepperoni',
      supplier: 'Cárnicos Express',
      qty: 10,
      unitPrice: 18000,
      note: 'Ingrediente principal'
    }
  ],

  activity: [
    {
      id: 1,
      title: 'Sistema inicializado',
      detail: 'Se cargaron mesas, pedidos, compras y menú base de Pizza House.'
    },
    {
      id: 2,
      title: 'Mesa 2 enviada a cocina',
      detail: 'El pedido 5002 fue tomado por Camilo y ya está en preparación.'
    },
    {
      id: 3,
      title: 'Mesa 8 facturada',
      detail: 'Se registró una venta cerrada con un combo familiar.'
    }
  ]
};