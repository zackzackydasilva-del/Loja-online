import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  ImagePlus,
  MessageSquareQuote,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { compressImageFileToDataUrl } from '../../utils/imageUpload';
import { SafeImage } from '../SafeImage';

interface AdminReviewsProps {
  searchFilter: string;
}

export const AdminReviews: React.FC<AdminReviewsProps> = ({ searchFilter }) => {
  const { products, reviews, createAdminReview, deleteAdminReview, adminToken } = useStore();

  const [productId, setProductId] = useState<string>(() => products[0]?.id || '');
  const [authorName, setAuthorName] = useState('');
  const [authorCity, setAuthorCity] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [verifiedPurchase, setVerifiedPurchase] = useState(true);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const selectedProductId =
    productId && products.some((p) => p.id === productId) ? productId : products[0]?.id || '';

  const productById = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const filteredReviews = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter((r) => {
      const prod = productById.get(r.productId);
      return (
        r.authorName.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q) ||
        (r.authorCity || '').toLowerCase().includes(q) ||
        (prod?.name || '').toLowerCase().includes(q)
      );
    });
  }, [reviews, searchFilter, productById]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = Math.max(0, 4 - photos.length);
    const chosen = files.slice(0, remaining);
    if (chosen.length === 0) return;

    setUploadingPhotos(true);
    setFeedback(null);
    try {
      const uploaded = await Promise.all(
        chosen.map(async (file) => {
          const dataUrl = await compressImageFileToDataUrl(file, 960, 0.82);
          let finalUrl = dataUrl;
          if (adminToken) {
            try {
              const res = await fetch('/api/admin/upload-image', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({ dataUrl, folder: 'products' }),
              });
              if (res.ok) {
                const payload = await res.json().catch(() => null);
                if (payload?.url && typeof payload.url === 'string') {
                  finalUrl = payload.url;
                }
              }
            } catch {
              // Keep compressed data URL fallback
            }
          }
          return finalUrl;
        })
      );
      setPhotos((prev) => [...prev, ...uploaded].slice(0, 4));
    } catch {
      setFeedback({ type: 'err', msg: 'Não foi possível processar uma das imagens selecionadas.' });
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed || photos.length >= 4) return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setFeedback({ type: 'err', msg: 'Informe um link de imagem válido iniciado por https:// ou http://.' });
        return;
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Informe um link de imagem válido iniciado por https:// ou http://.' });
      return;
    }
    setFeedback(null);
    setPhotos((prev) => [...prev, trimmed].slice(0, 4));
    setPhotoUrlInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!selectedProductId) {
      setFeedback({ type: 'err', msg: 'Adicione pelo menos um produto ao catálogo primeiro.' });
      return;
    }

    setSubmitting(true);
    try {
      await createAdminReview({
        productId: selectedProductId,
        authorName: authorName.trim(),
        authorCity: authorCity.trim() || undefined,
        rating,
        comment: comment.trim(),
        photos,
        verifiedPurchase,
      });
      setAuthorName('');
      setAuthorCity('');
      setRating(5);
      setComment('');
      setPhotos([]);
      setPhotoUrlInput('');
      setFeedback({
        type: 'ok',
        msg: 'Depoimento publicado com sucesso na página do produto.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Não foi possível criar o depoimento.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProduct = productById.get(selectedProductId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Create Testimonial Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-[24px] p-6 border border-black/5 space-y-4"
      >
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#1C1C1E] text-white flex items-center justify-center shrink-0">
            <MessageSquareQuote className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#1C1C1E]">
              Criar Depoimento com Imagem
            </h2>
            <p className="text-[11px] text-[#72726E] mt-0.5">
              Adicione avaliações de clientes com fotografias reais diretamente na página do produto escolhido.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#555552] mb-1">
            Produto Associado <span className="text-red-600">*</span>
          </label>
          <select
            required
            value={selectedProductId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1C1C1E]"
          >
            {products.length === 0 ? (
              <option value="">Sem produtos no catálogo</option>
            ) : (
              products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.category})
                </option>
              ))
            )}
          </select>

          {selectedProduct && (
            <div className="mt-2 flex items-center gap-2.5 p-2 rounded-xl bg-[#F6F6F4] border border-black/5">
              <div className="w-10 h-11 rounded-lg bg-white overflow-hidden shrink-0">
                <SafeImage
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1C1C1E] truncate">
                  {selectedProduct.name}
                </p>
                <p className="text-[11px] text-[#72726E]">
                  {selectedProduct.category} · {selectedProduct.sku}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#555552] mb-1">
              Nome do Cliente <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ex: Mariana S."
              className="w-full border border-black/15 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1C1E]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#555552] mb-1">
              Cidade (opcional)
            </label>
            <input
              type="text"
              maxLength={50}
              value={authorCity}
              onChange={(e) => setAuthorCity(e.target.value)}
              placeholder="Ex: Luanda"
              className="w-full border border-black/15 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1C1E]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#555552] mb-1.5">
            Classificação
          </label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} estrelas`}
                className="p-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
              >
                <Star
                  className={`w-5 h-5 ${
                    star <= rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-black/20'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-mono font-semibold text-[#1C1C1E] tabular-nums">
              {rating}/5
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#555552] mb-1">
            Depoimento / Comentário <span className="text-red-600">*</span>
          </label>
          <textarea
            required
            minLength={3}
            maxLength={800}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ex: A peça chegou impecável, tecido leve e caimento perfeito..."
            className="w-full border border-black/15 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C1C1E]"
          />
        </div>

        {/* Image Upload & URLs for Testimonial */}
        <div className="p-3.5 rounded-2xl bg-[#F6F6F4] border border-black/8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#1C1C1E]">
                Imagens do Depoimento ({photos.length}/4)
              </p>
              <p className="text-[11px] text-[#72726E]">
                Carregue fotografias do produto ou adicione um link de imagem.
              </p>
            </div>
            {photos.length < 4 && (
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1C1E] text-white text-[11px] font-medium hover:bg-[#323235] cursor-pointer shrink-0">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{uploadingPhotos ? 'A carregar...' : 'Carregar Foto'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadFiles}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {photos.length < 4 && (
            <div className="flex gap-2">
              <input
                type="url"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder="Ou cole o URL https:// da imagem..."
                className="flex-1 bg-white border border-black/15 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#1C1C1E]"
              />
              <button
                type="button"
                onClick={handleAddPhotoUrl}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-black/15 text-xs font-medium text-[#1C1C1E] hover:bg-black/5 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Juntar</span>
              </button>
            </div>
          )}

          {photos.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              {photos.map((url, idx) => (
                <div
                  key={`${idx}-${url.slice(0, 24)}`}
                  className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-black/10"
                >
                  <SafeImage
                    src={url}
                    alt={`Imagem do depoimento ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remover imagem"
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#1C1C1E] cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedPurchase}
            onChange={(e) => setVerifiedPurchase(e.target.checked)}
            className="rounded"
          />
          <span>Mostrar selo &ldquo;Entregue&rdquo; (compra verificada)</span>
        </label>

        {feedback && (
          <p
            className={`text-xs px-3.5 py-2.5 rounded-xl ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {feedback.msg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || uploadingPhotos || !selectedProductId}
          className="w-full py-2.5 px-5 rounded-full bg-[#1C1C1E] text-white text-xs font-semibold hover:bg-[#323235] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {submitting ? 'A publicar...' : 'Publicar Depoimento'}
        </button>
      </form>

      {/* Published Testimonials List */}
      <div className="lg:col-span-7 bg-white rounded-[24px] p-6 border border-black/5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#1C1C1E]">
              Depoimentos Publicados ({filteredReviews.length})
            </h2>
            <p className="text-[11px] text-[#72726E] mt-0.5">
              Todos os depoimentos ficam visíveis imediatamente na página de cada produto.
            </p>
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="rounded-2xl bg-[#F6F6F4] p-10 text-center space-y-2 border border-black/5">
            <MessageSquareQuote className="w-7 h-7 text-[#8A8A85] mx-auto" />
            <p className="text-sm font-semibold text-[#1C1C1E]">
              {reviews.length === 0
                ? 'Ainda não existem depoimentos publicados.'
                : 'Nenhum depoimento corresponde à pesquisa.'}
            </p>
            <p className="text-xs text-[#72726E]">
              Utilize o formulário ao lado para criar o primeiro depoimento com imagem.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[72vh] overflow-y-auto pr-1">
            {filteredReviews.map((rev) => {
              const prod = productById.get(rev.productId);
              return (
                <article
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#F6F6F4] border border-black/6 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {prod && (
                        <div className="w-9 h-10 rounded-lg bg-white overflow-hidden shrink-0 border border-black/8">
                          <SafeImage
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1C1C1E] truncate">
                          {prod?.name || 'Produto removido'}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-[#555552]">
                          <span className="font-medium text-[#1C1C1E]">{rev.authorName}</span>
                          {rev.authorCity && <span>· {rev.authorCity}</span>}
                          <span className="font-mono text-[#72726E] tabular-nums">
                            · {rev.createdAt}
                          </span>
                          {rev.verifiedPurchase && (
                            <span className="inline-flex items-center gap-0.5 text-emerald-700 font-medium">
                              <BadgeCheck className="w-3 h-3" />
                              <span>Entregue</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              n <= rev.rating
                                ? 'fill-[#F59E0B] text-[#F59E0B]'
                                : 'text-black/15'
                            }`}
                          />
                        ))}
                      </div>

                      {pendingDeleteId === rev.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={deletingId === rev.id}
                            onClick={async () => {
                              setDeletingId(rev.id);
                              try {
                                await deleteAdminReview(rev.id);
                              } finally {
                                setDeletingId(null);
                                setPendingDeleteId(null);
                              }
                            }}
                            className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-medium hover:bg-red-700 cursor-pointer"
                          >
                            {deletingId === rev.id ? 'A apagar...' : 'Confirmar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="px-2 py-1 rounded-full bg-white text-[#555552] text-[11px] font-medium border border-black/10 cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(rev.id)}
                          aria-label="Eliminar depoimento"
                          className="p-1.5 rounded-lg text-[#72726E] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-[#222222] leading-relaxed whitespace-pre-line">
                    {rev.comment}
                  </p>

                  {rev.photos && rev.photos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {rev.photos.map((photoUrl, pIdx) => (
                        <div
                          key={pIdx}
                          className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-black/10"
                        >
                          <SafeImage
                            src={photoUrl}
                            alt={`Foto ${pIdx + 1} de ${rev.authorName}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
