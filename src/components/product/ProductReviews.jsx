import { Star } from "lucide-react";

function ProductReviews({ reviews }) {
  return (
    <section className="product-section">
      <div className="product-section-heading">
        <h2>Avaliações</h2>
        <span>Dados demonstrativos</span>
      </div>

      {reviews.length > 0 ? (
        <div className="reviews-list">
          {reviews.map((review) => (
            <article
              className="review-card"
              key={review.id}
            >
              <div className="review-header">
                <strong>{review.author}</strong>

                <span className="review-stars">
                  <Star size={16} fill="currentColor" />
                  {review.rating}/5
                </span>
              </div>

              <p>{review.comment}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-reviews">
          Ainda não há avaliações demonstrativas para este produto.
        </p>
      )}
    </section>
  );
}

export default ProductReviews;