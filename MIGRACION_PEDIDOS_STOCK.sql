-- Seguimiento del descuento de inventario por pedido.
-- Los pedidos que ya existían se consideran descontados para conservar
-- el estado actual del inventario y evitar duplicar movimientos.
ALTER TABLE pedidos
  ADD COLUMN IF NOT EXISTS inventario_descontado TINYINT(1) NOT NULL DEFAULT 1;

-- Los pedidos nuevos se insertan explícitamente con inventario_descontado = 0.
-- Al cambiar su estado a "completado", Flask descuenta el producto terminado.
