import { preferenceCategories } from
  "../../data/preferenceCategories";

function PreferencePicker({
  selectedCategories,
  selectedTopics,
  onCategoriesChange,
  onTopicsChange,
}) {
  function toggleCategory(slug) {
    const nextCategories =
      selectedCategories.includes(slug)
        ? selectedCategories.filter(
            (item) => item !== slug
          )
        : [...selectedCategories, slug];

    // Retira assuntos pertencentes a categorias removidas.

    const validTopics = selectedTopics.filter(
      (topicId) =>
        preferenceCategories.some(
          (category) =>
            nextCategories.includes(category.slug) &&
            category.topics.some(
              (topic) => topic.id === topicId
            )
        )
    );

    onCategoriesChange(nextCategories);
    onTopicsChange(validTopics);
  }

  function toggleTopic(topicId) {
    const nextTopics =
      selectedTopics.includes(topicId)
        ? selectedTopics.filter(
            (item) => item !== topicId
          )
        : [...selectedTopics, topicId];

    onTopicsChange(nextTopics);
  }

  const expandedCategories =
    preferenceCategories.filter(
      (category) =>
        selectedCategories.includes(category.slug)
    );

  const relatedSlugs = [
    ...new Set(
      expandedCategories.flatMap(
        (category) => category.related
      )
    ),
  ];

  const suggestedCategories =
    preferenceCategories
      .filter(
        (category) =>
          relatedSlugs.includes(category.slug) &&
          !selectedCategories.includes(category.slug)
      )
      .slice(0, 4);

  return (
    <div className="preference-picker">
      <h2>1. Escolha suas categorias favoritas</h2>

      <p>
        Selecione os assuntos que mais interessam a você.
      </p>

      <div className="preference-category-grid">
        {preferenceCategories.map((category) => {
          const selected =
            selectedCategories.includes(category.slug);

          return (
            <button
              key={category.slug}
              type="button"
              aria-pressed={selected}
              className={`preference-category ${
                selected ? "selected" : ""
              }`}
              onClick={() =>
                toggleCategory(category.slug)
              }
            >
              <span>{category.name}</span>

              <small>
                {selected
                  ? "Selecionado ✓"
                  : "Selecionar"}
              </small>
            </button>
          );
        })}
      </div>

      {expandedCategories.length > 0 && (
        <section className="expanded-interests">
          <h2>2. Explore assuntos mais específicos</h2>

          <p>
            Essas opções aparecem de acordo com suas escolhas.
          </p>

          {expandedCategories.map((category) => (
            <div
              className="interest-group"
              key={category.slug}
            >
              <h3>{category.name}</h3>

              <div className="interest-options">
                {category.topics.map((topic) => {
                  const selected =
                    selectedTopics.includes(topic.id);

                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={selected}
                      className={`interest-chip ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() =>
                        toggleTopic(topic.id)
                      }
                    >
                      {selected ? "✓ " : "+ "}
                      {topic.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {suggestedCategories.length > 0 && (
        <section className="related-interests">
          <h2>3. Talvez você também goste de...</h2>

          <div className="interest-options">
            {suggestedCategories.map((category) => (
              <button
                key={category.slug}
                type="button"
                className="interest-chip"
                onClick={() =>
                  toggleCategory(category.slug)
                }
              >
                + {category.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="preference-counter">
        {selectedCategories.length} categorias e{" "}
        {selectedTopics.length} assuntos selecionados
      </p>
    </div>
  );
}

export default PreferencePicker;