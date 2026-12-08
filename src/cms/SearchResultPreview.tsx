import styles from './settings-preview.module.css'

export function SearchResultPreview({ path, title, description }: {
  path?: string | null
  title?: string | null
  description?: string | null
}) {
  return <section className={styles.panel} aria-label="Search preview">
    <header><h3>Search preview</h3></header>
    <div className={styles.searchSample}>
      <small>{path || 'Set the page address'}</small>
      <strong>{title || 'Add a page heading'}</strong>
      <p>{description || 'Add a search description.'}</p>
    </div>
  </section>
}
