.details-container {
  max-width: 860px;
}

.details-topbar {
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.details-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 28px;
  box-shadow: 0 10px 24px rgba(44, 62, 80, 0.06);
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.details-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}

.details-genre-pill {
  display: inline-block;
  background: var(--soft);
  border: 1px solid var(--border);
  color: var(--primary);
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 8px;
}

.details-title {
  font-size: 30px;
  color: var(--primary);
  line-height: 1.25;
}

.details-meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 14px 16px;
}

.details-meta-item span {
  display: block;
  font-size: 12px;
  color: var(--muted);
}

.details-meta-item strong {
  font-size: 15px;
  color: var(--primary);
}

.details-desc h3 {
  font-size: 16px;
  color: var(--primary);
  margin-bottom: 6px;
}

.details-desc p {
  font-size: 15px;
  color: var(--text);
}

.details-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 8px;
}

.details-feedback {
  margin-top: 16px;
  padding: 14px 18px;
  border-radius: 14px;
  font-weight: 700;
  font-size: 14px;
  border: 1px solid var(--border);
}

.details-feedback.success {
  background: #E8F5E9;
  color: var(--success);
  border-color: #C8E6C9;
}

.details-feedback.warning {
  background: #FFF3E0;
  color: var(--warning);
  border-color: #FFE0B2;
}

.details-feedback.info {
  background: var(--soft);
  color: var(--primary);
}