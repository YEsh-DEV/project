import type { ProjectContent } from "../../types";

export default {
  title: "NCAA Tournament Outcome Prediction",
  theme: "dark",
  tags: ["python", "xgboost", "scikit-learn"],
  videoBorder: false,
  source: "https://github.com/YEsh-DEV/NACC-Tournment",
  description:
    "Trained an NCAA tournament outcome prediction model using XGBoost within a scikit-learn pipeline, applying Stratified K-Fold cross-validation to optimize log-loss boundaries by 14% for robust performance evaluation.",
  components: [],
} as const satisfies ProjectContent;
