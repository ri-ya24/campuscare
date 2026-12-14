def find_duplicates(description, existing_grievances):
    if not isinstance(existing_grievances, list) or not existing_grievances:
        return []

    valid_records = [
        item for item in existing_grievances
        if isinstance(item, dict)
        and isinstance(item.get("description"), str)
        and item["description"].strip()
    ]

    if not valid_records:
        return []

    descriptions = [description.strip()] + [
        item["description"].strip() for item in valid_records
    ]

    try:
        # Word-level similarity
        word_vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words="english",
            sublinear_tf=True
        )

        word_vectors = word_vectorizer.fit_transform(descriptions)
        word_scores = cosine_similarity(
            word_vectors[0:1], word_vectors[1:]
        ).flatten()

        # Character-level similarity helps match different wording
        char_vectorizer = TfidfVectorizer(
            analyzer="char_wb",
            ngram_range=(3, 5),
            sublinear_tf=True
        )

        char_vectors = char_vectorizer.fit_transform(descriptions)
        char_scores = cosine_similarity(
            char_vectors[0:1], char_vectors[1:]
        ).flatten()

    except ValueError:
        return []

    matches = []

    for record, word_score, char_score in zip(
        valid_records, word_scores, char_scores
    ):
        similarity = float((word_score * 0.6) + (char_score * 0.4))

        if similarity >= 0.25:
            matches.append({
                "grievanceId": record.get("id"),
                "similarity": round(similarity, 3),
                "description": record["description"][:250]
            })

    matches.sort(
        key=lambda item: item["similarity"],
        reverse=True
    )

    return matches[:5]