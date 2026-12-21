"""Game-only display names. Keep source indices and metre geometry intact."""

# Only the label table is rewritten. Match the whole display name so nearby
# routes, districts and individual segments retain their original IDs.
street_labels={
    '领事馆路':'青荫里路',
    '公安路二段':'和风路二段',
    '公安路三段':'和风路三段',
    '警校路一段':'林溪路一段',
    '警校路二段':'林溪路二段',
    '政府街':'青梧街',
}


def encoded_labels(names):
    return '\0'.join(street_labels.get(name,name) for name in names).encode('utf-8')
