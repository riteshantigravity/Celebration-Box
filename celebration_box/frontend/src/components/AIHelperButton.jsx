import React from 'react';
import { Link } from 'react-router-dom';
import { Bot } from 'lucide-react';

export default function AIHelperButton() {
  return (
    <Link
      to="/smart-finder"
      className="ai-helper-button"
      aria-label="Open AI gift assistant"
    >
      <span className="ai-helper-core">
        <Bot className="h-5 w-5 text-white" />
        <span className="ai-helper-pulse" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="ai-helper-label">AI Gift Assistant</span>
        <span className="text-[11px] text-[#4A1525] font-semibold opacity-80">Fast recommendations</span>
      </span>
    </Link>
  );
}
