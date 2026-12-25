# Evaluation

The [UCI SMS Spam Collection](https://doi.org/10.24432/C5CC84) by T. Almeida and J. Hidalgo (2011) labels English SMS as spam or ordinary (“ham”). A spam label does not establish fraud. These results cannot measure scam detection, conversation quality, sender identity, or performance in Spanish and Chinese.

## Held-out results

| Component | Spam prompted for review | Ordinary SMS prompted for review | Missed spam |
| --- | ---: | ---: | ---: |
| English SMS model alone | 110 / 126 | 2 / 920 | 16 |
| Combined checker | 112 / 126 | 38 / 920 | 14 |

For the full checker, “review” includes both caution levels. All 150 flagged messages received “Review carefully.” None received “High concern.” The other 896 had no clear signals. This benchmark did not exercise high concern. It also shows the trade-off in the combined checker, which highlighted more ordinary messages. The unit tests separately exercise high-concern scenarios with synthetic examples.

## Reproduce with Node 20+

Download and unzip the dataset. From the repository root run these commands with the path to the extracted text file.

```sh
node evaluation/train.mjs /path/to/SMSSpamCollection
node evaluation/report.mjs /path/to/SMSSpamCollection
node --test test.mjs
```

The first command writes weights.mjs. The training script lowercases messages and normalizes URLs, amounts, digits and punctuation before deduplication. It retains the last row for each normalized text and uses a deterministic modulo-five split. From 5,574 rows, 5,097 normalized templates remain. Training uses 4,051. The remaining 1,046 are held out. Similar wording can still appear across splits. The test set is a subset of the same corpus, not an independent modern fraud dataset.

Training computes normalized word and bigram TF-IDF features on training data only. Terms must occur in five or more training messages. A weighted logistic regression is learned over 32 passes. The fixed decision threshold is 0.65 with at least three matched features. No raw SMS file is bundled. A separate nearest-centroid model uses 124 hand-written synthetic examples across seven categories. Its scores are not calibrated.

Data and derived weights are attributed to Almeida and Hidalgo, [UCI, 2011](https://archive.ics.uci.edu/dataset/228/sms+spam+collection), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include normalization, deduplication and training.
