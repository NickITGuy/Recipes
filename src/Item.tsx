export function Item({
  id,
  size = 32,
  lazy = false,
}: {
  id: string
  size?: number
  lazy?: boolean
}) {
  return (
    <img
      width={size}
      height={size}
      src={`/items/${id}.png`}
      className="item"
      alt=""
      draggable={false}
      loading={lazy ? "lazy" : "eager"}
    />
  )
}
