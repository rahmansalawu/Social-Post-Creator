export interface Opinion {
  speaker: string;
  statement: string;
}

export interface Topic {
  topic: string;
  opinions: Opinion[];
}

export interface AnalysisResult {
  speakerCount: number;
  summary: string;
  topics: Topic[];
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  summary: string;
  result: AnalysisResult;
}
