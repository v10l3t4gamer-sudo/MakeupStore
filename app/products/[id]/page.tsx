import { getProductById } from "@/services/products-service";
import { title } from "@/components/primitives";
import { Avatar, Card } from "@heroui/react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductActions } from "@/components/product-actions";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const numericId = Number(id);

  if (!numericId || Number.isNaN(numericId)) {
    return notFound();
  }

  let response: any = null;
  try {
    response = await getProductById(id);
  } catch {
    return notFound();
  }

  // Soporta respuesta directa, arreglo [product] o { product } / { data }
  const product = Array.isArray(response)
    ? response[0]
    : response?.product ?? response?.data ?? response;

  if (!product || (!product.name && !product.id)) {
    return notFound();
  }

  const images: string[] = Array.isArray(product.images)
    ? product.images
    : [];
  const coverSrc =
    product.cover ||
    images[0] ||
    "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop";
  const priceNumber = Number(product.price ?? 0);
  const formattedPrice = Number.isNaN(priceNumber)
    ? String(product.price ?? "0.00")
    : priceNumber.toLocaleString("es-MX", { minimumFractionDigits: 2 });
  const brandName = product.brand || "Tienda";
  const brandInitials =
    brandName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word: string) => word[0]?.toUpperCase())
      .join("") || "PR";

  return (
    <div className="max-w-7xl mx-auto p-1 md:p-4 space-y-4">
      <div>
        <Link
          href="/"
          className="text-sm font-medium text-rose-500 hover:underline"
        >
          ← Volver al catálogo
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
        <div className="flex flex-col items-center gap-4 bg-stone-50 p-8 rounded-xl border border-stone-100">
          <img
            alt={product.name || "Producto"}
            className="pointer-events-none aspect-square w-full max-w-sm rounded-2xl object-cover select-none"
            loading="lazy"
            src={coverSrc}
          />

          {images.length > 1 && (
            <div className="flex gap-2 flex-wrap justify-center">
              {images.map((imgUrl, idx) => (
                <img
                  key={`${imgUrl}-${idx}`}
                  src={imgUrl}
                  alt={`${product.name || "Producto"} ${idx + 1}`}
                  className="h-16 w-16 object-cover rounded-lg border border-stone-200"
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h1
            className={`${title()} text-2xl md:text-3xl font-bold tracking-tight text-indigo-950`}
          >
            {product.name}
          </h1>

          {product.rating !== undefined &&
            product.rating !== null &&
            product.rating !== "" && (
              <div className="flex items-center gap-1 text-sm text-stone-600">
                <span className="text-yellow-400">★</span>
                <span className="font-semibold text-yellow-950">
                  {product.rating}
                </span>
              </div>
            )}

          <div className="text-2xl font-bold text-rose-900">
            ${formattedPrice} {product.currency || "MXN"}
          </div>

          {product.description && (
            <Card className="border-none shadow-none bg-stone-50 p-4">
              <Card.Header className="flex flex-col items-start pb-0">
                <Card.Description className="text-teal-800 text-sm leading-relaxed whitespace-pre-line">
                  {product.description}
                </Card.Description>
              </Card.Header>
            </Card>
          )}

          {product.stock !== undefined && product.stock !== null && (
            <p className="text-sm text-teal-800">
              Disponibles:{" "}
              <span className="font-semibold text-teal-950">
                {product.stock}
              </span>{" "}
              unidades
            </p>
          )}

          <ProductActions
            productId={Number(product.id ?? numericId)}
            productName={product.name || "este producto"}
          />

          <Card.Footer className="flex gap-2 items-center pt-4 border-t border-stone-100 mt-2 px-0">
            <Avatar aria-label={`${brandName} profile picture`} className="size-6">
              <Avatar.Image
                alt={`${brandName} avatar`}
                src="https://media.licdn.com/dms/image/v2/C4E0BAQHTJZvAwzuSmQ/company-logo_200_200/company-logo_200_200/0/1641338984735/corrugados_del_altiplano_logo?e=2147483647&v=beta&t=2G5wANmWN6ZZJAujpCBqFL-_XEfruEPqtFIhfXTJ1Eo"
              />
              <Avatar.Fallback className="text-xs">
                {brandInitials}
              </Avatar.Fallback>
            </Avatar>
            <span className="text-xs text-teal-800 font-medium">
              By {brandName}
            </span>
          </Card.Footer>
        </div>
      </div>
    </div>
  );
}