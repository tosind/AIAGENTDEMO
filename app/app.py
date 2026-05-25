import pandas as pd
import plotly.express as px
import streamlit as st
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


st.set_page_config(
    page_title="Genesis Input RAG Visualizer",
    page_icon="G",
    layout="wide",
)

DEFAULT_DATA = "data/genesis_corrosion_sample.csv"

REQUIRED_COLUMNS = {
    "asset_id",
    "asset_type",
    "site",
    "system",
    "material",
    "environment",
    "corrosion_mechanism",
    "corrosion_rate_mpy",
    "wall_loss_pct",
    "last_inspection_days",
    "risk_score",
    "predicted_failure_months",
    "recommendation",
    "engineer_notes",
}

GLOSSARY = {
    "Asset integrity": "Keeping pipelines, tanks, sewers, and related assets safe, compliant, and fit for service.",
    "Corrosion rate": "Estimated material loss over time, often expressed in mils per year.",
    "Wall loss": "Percentage of original wall thickness that has been lost to corrosion or erosion.",
    "MIC": "Microbiologically influenced corrosion caused or accelerated by microbial activity.",
    "CUI": "Corrosion under insulation, often hidden until inspection exposes it.",
    "Mitigation": "Action to reduce risk, such as coating, chemical treatment, repair, replacement, or monitoring.",
    "Decision support": "Software that organizes evidence and recommends next steps while engineers remain accountable.",
    "Human-in-the-loop": "AI drafts or ranks evidence, and a domain expert reviews before action.",
}


def normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]
    return df


@st.cache_data
def load_default_data() -> pd.DataFrame:
    return normalize_columns(pd.read_csv(DEFAULT_DATA))


def build_documents(df: pd.DataFrame) -> list[str]:
    docs = []
    for _, row in df.iterrows():
        docs.append(
            " | ".join(
                [
                    f"Asset {row.get('asset_id', '')}",
                    f"type {row.get('asset_type', '')}",
                    f"site {row.get('site', '')}",
                    f"system {row.get('system', '')}",
                    f"material {row.get('material', '')}",
                    f"environment {row.get('environment', '')}",
                    f"corrosion mechanism {row.get('corrosion_mechanism', '')}",
                    f"corrosion rate {row.get('corrosion_rate_mpy', '')} mpy",
                    f"wall loss {row.get('wall_loss_pct', '')} percent",
                    f"last inspection {row.get('last_inspection_days', '')} days ago",
                    f"risk score {row.get('risk_score', '')}",
                    f"predicted failure {row.get('predicted_failure_months', '')} months",
                    f"recommendation {row.get('recommendation', '')}",
                    f"engineer notes {row.get('engineer_notes', '')}",
                ]
            )
        )
    return docs


def retrieve_rows(df: pd.DataFrame, query: str, top_k: int) -> pd.DataFrame:
    documents = build_documents(df)
    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    matrix = vectorizer.fit_transform(documents + [query])
    scores = cosine_similarity(matrix[-1], matrix[:-1]).flatten()
    results = df.copy()
    results["retrieval_score"] = scores
    return results.sort_values("retrieval_score", ascending=False).head(top_k)


def risk_band(score: float) -> str:
    if score >= 85:
        return "Critical"
    if score >= 70:
        return "High"
    if score >= 50:
        return "Medium"
    return "Low"


def build_briefing(matches: pd.DataFrame, query: str) -> str:
    if matches.empty:
        return "No matching evidence was retrieved."

    lead = matches.iloc[0]
    high_risk = matches[matches["risk_score"] >= 70]
    common_mechanisms = ", ".join(matches["corrosion_mechanism"].dropna().astype(str).head(4))
    return f"""
Query: {query}

Most relevant asset: {lead['asset_id']} at {lead['site']} ({lead['asset_type']})

Why it surfaced:
- Risk score {lead['risk_score']} with {lead['wall_loss_pct']}% wall loss and {lead['corrosion_rate_mpy']} mpy corrosion rate.
- Mechanism: {lead['corrosion_mechanism']}.
- Field context: {lead['engineer_notes']}.

Recommended human review:
- Validate the retrieved evidence with a corrosion/materials engineer.
- Check whether the mitigation recommendation matches the latest inspection and operating conditions.
- If confidence is low or the asset is safety-critical, route to expert review before any automated report is issued.

Pattern across retrieved rows:
- {len(high_risk)} of {len(matches)} retrieved rows are high or critical risk.
- Common mechanisms in the evidence set: {common_mechanisms}.
""".strip()


def validate_data(df: pd.DataFrame) -> list[str]:
    missing = sorted(REQUIRED_COLUMNS.difference(df.columns))
    if missing:
        return [f"Missing required columns: {', '.join(missing)}"]
    return []


def render_metric(label: str, value: str, detail: str) -> None:
    st.markdown(
        f"""
        <div class="metric-card">
            <div class="metric-label">{label}</div>
            <div class="metric-value">{value}</div>
            <div class="metric-detail">{detail}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )


st.markdown(
    """
    <style>
    .block-container { padding-top: 1.4rem; }
    .metric-card {
        border: 1px solid #d9e2e7;
        border-radius: 8px;
        padding: 14px 16px;
        background: #ffffff;
        min-height: 112px;
    }
    .metric-label {
        color: #53636d;
        font-size: 0.78rem;
        text-transform: uppercase;
        letter-spacing: 0;
        font-weight: 700;
    }
    .metric-value {
        color: #12232f;
        font-size: 1.9rem;
        line-height: 1.2;
        font-weight: 760;
        margin-top: 6px;
    }
    .metric-detail {
        color: #687983;
        font-size: 0.9rem;
        margin-top: 6px;
    }
    .briefing {
        border-left: 4px solid #0f766e;
        background: #f3faf8;
        padding: 16px 18px;
        border-radius: 6px;
        white-space: pre-wrap;
        color: #152a35;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

st.title("Genesis Input RAG Visualizer")
st.caption(
    "A fast prototype for visualizing corrosion-risk input data, retrieving relevant evidence rows, "
    "and generating a human-reviewed technical briefing."
)

with st.sidebar:
    st.header("Data")
    uploaded = st.file_uploader("Upload corrosion CSV", type=["csv"])
    top_k = st.slider("Retrieved evidence rows", min_value=3, max_value=10, value=5)
    st.divider()
    st.header("Industry terms")
    for term, definition in GLOSSARY.items():
        with st.expander(term):
            st.write(definition)

if uploaded:
    df = normalize_columns(pd.read_csv(uploaded))
else:
    df = load_default_data()

errors = validate_data(df)
if errors:
    st.error("The current dataset is not compatible with this demo.")
    for error in errors:
        st.write(error)
    st.stop()

df["risk_band"] = df["risk_score"].apply(risk_band)
df["inspection_status"] = df["last_inspection_days"].apply(
    lambda days: "Overdue" if days > 365 else "Current"
)

filter_col_1, filter_col_2, filter_col_3 = st.columns(3)
with filter_col_1:
    sites = st.multiselect("Sites", sorted(df["site"].unique()), default=sorted(df["site"].unique()))
with filter_col_2:
    mechanisms = st.multiselect(
        "Mechanisms",
        sorted(df["corrosion_mechanism"].unique()),
        default=sorted(df["corrosion_mechanism"].unique()),
    )
with filter_col_3:
    bands = st.multiselect(
        "Risk bands",
        ["Critical", "High", "Medium", "Low"],
        default=["Critical", "High", "Medium", "Low"],
    )

filtered = df[
    df["site"].isin(sites)
    & df["corrosion_mechanism"].isin(mechanisms)
    & df["risk_band"].isin(bands)
].copy()

metric_1, metric_2, metric_3, metric_4 = st.columns(4)
with metric_1:
    render_metric("Assets", str(len(filtered)), "Rows available for retrieval")
with metric_2:
    render_metric(
        "High / Critical",
        str(len(filtered[filtered["risk_score"] >= 70])),
        "Prioritized for expert review",
    )
with metric_3:
    render_metric(
        "Avg risk score",
        f"{filtered['risk_score'].mean():.1f}" if not filtered.empty else "0",
        "Across current filters",
    )
with metric_4:
    render_metric(
        "Overdue inspections",
        str(len(filtered[filtered["inspection_status"] == "Overdue"])),
        "More than 365 days since inspection",
    )

st.divider()

query_col, brief_col = st.columns([0.9, 1.1])
with query_col:
    st.subheader("Ask the input data")
    default_query = "Which assets show high corrosion risk and need mitigation review?"
    query = st.text_area(
        "Natural-language retrieval query",
        value=default_query,
        height=92,
    )
    matches = retrieve_rows(filtered, query, top_k) if query.strip() and not filtered.empty else filtered.head(0)
    st.dataframe(
        matches[
            [
                "retrieval_score",
                "asset_id",
                "site",
                "asset_type",
                "corrosion_mechanism",
                "corrosion_rate_mpy",
                "wall_loss_pct",
                "risk_score",
                "predicted_failure_months",
                "recommendation",
            ]
        ],
        use_container_width=True,
        hide_index=True,
    )

with brief_col:
    st.subheader("Engineer review briefing")
    briefing = build_briefing(matches, query)
    st.markdown(f"<div class='briefing'>{briefing}</div>", unsafe_allow_html=True)

st.divider()

chart_1, chart_2 = st.columns(2)
with chart_1:
    st.subheader("Risk matrix")
    fig = px.scatter(
        filtered,
        x="corrosion_rate_mpy",
        y="wall_loss_pct",
        color="risk_band",
        size="risk_score",
        hover_data=["asset_id", "site", "corrosion_mechanism", "recommendation"],
        color_discrete_map={
            "Critical": "#b91c1c",
            "High": "#dc6b19",
            "Medium": "#d6a012",
            "Low": "#0f766e",
        },
        labels={
            "corrosion_rate_mpy": "Corrosion rate (mpy)",
            "wall_loss_pct": "Wall loss (%)",
        },
    )
    fig.update_layout(margin=dict(l=10, r=10, t=10, b=10), height=420)
    st.plotly_chart(fig, use_container_width=True)

with chart_2:
    st.subheader("Predicted failure window")
    ranked = filtered.sort_values("predicted_failure_months", ascending=True).head(12)
    fig = px.bar(
        ranked,
        x="predicted_failure_months",
        y="asset_id",
        color="risk_band",
        orientation="h",
        hover_data=["site", "recommendation", "engineer_notes"],
        color_discrete_map={
            "Critical": "#b91c1c",
            "High": "#dc6b19",
            "Medium": "#d6a012",
            "Low": "#0f766e",
        },
        labels={
            "predicted_failure_months": "Predicted failure window (months)",
            "asset_id": "Asset",
        },
    )
    fig.update_layout(margin=dict(l=10, r=10, t=10, b=10), height=420, yaxis={"categoryorder": "total ascending"})
    st.plotly_chart(fig, use_container_width=True)

st.subheader("Evidence table")
st.dataframe(
    filtered.sort_values("risk_score", ascending=False),
    use_container_width=True,
    hide_index=True,
)

st.download_button(
    "Export filtered evidence CSV",
    data=filtered.to_csv(index=False),
    file_name="genesis_filtered_evidence.csv",
    mime="text/csv",
)
