function UserTrend({
  variant,
  title,
  scale,
  entries,
  getKey,
  getScore,
  getLabel,
  getTitle,
}) {
  if (!entries.length) {
    return null;
  }

  const trendTitleId = `${variant}-trend-title`;

  return (
    <section
      className={`${variant}-trend`}
      aria-labelledby={trendTitleId}
    >
      <div className={`${variant}-dashboard__section-heading`}>
        <div>
          <p className={`${variant}-dashboard__eyebrow`}>
            LAST SEVEN CHECK-INS
          </p>
          <h2 id={trendTitleId}>{title}</h2>
        </div>

        <span className={`${variant}-trend__scale`}>{scale}</span>
      </div>

      <ol className={`${variant}-trend__bars`}>
        {entries.map((entry) => {
          const score = getScore(entry);
          const label = getLabel(entry, score);

          return (
            <li key={getKey(entry)} title={getTitle(entry, score, label)}>
              <span className={`${variant}-trend__score`}>{label}</span>
              <span
                className={`${variant}-trend__bar`}
                style={{ height: `${Math.max(score * 10, 8)}%` }}
              />
              <span className={`${variant}-trend__date`}>
                {new Date(entry.creationDate).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function UserDashboard({
  variant,
  rootClassName,
  contentClassName,
  dashboardId,
  historyId,
  count,
  metricsLabel,
  metrics,
  trend,
  error,
  history,
}) {
  return (
    <section className={rootClassName} aria-labelledby={dashboardId}>
      <div className={contentClassName}>
        <span className={`${variant}-dashboard__count`}>{count} entries</span>

        <div className={`${variant}-dashboard__overview`}>
          <div
            className={`${variant}-dashboard__metrics`}
            aria-label={metricsLabel}
          >
            {metrics.map(({ label, value, tone, valueClassName }) => (
              <article
                className={`${variant}-metric ${variant}-metric--${tone}`}
                key={label}
              >
                <span className={`${variant}-metric__label`}>{label}</span>
                <span
                  className={[
                    `${variant}-metric__value`,
                    valueClassName,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {value}
                </span>
              </article>
            ))}
          </div>

          {trend && <UserTrend variant={variant} {...trend} />}
        </div>

        <section
          className={`${variant}-history`}
          aria-labelledby={historyId}
        >
          <div className={`${variant}-dashboard__section-heading`}>
            <div>
              <p className={`${variant}-dashboard__eyebrow`}>YOUR JOURNAL</p>
              <h2 id={historyId}>Recent entries</h2>
            </div>
          </div>

          {error && (
            <p
              className={`${variant}-dashboard__message ${variant}-dashboard__message--error`}
              role="alert"
            >
              {error}
            </p>
          )}

          {history}
        </section>
      </div>
    </section>
  );
}
