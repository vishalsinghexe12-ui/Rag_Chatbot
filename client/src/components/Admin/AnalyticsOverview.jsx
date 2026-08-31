import React from 'react';
import StatCard from './StatCard';
import {
  FileText,
  MessageSquare,
  Users,
  CheckCircle,
  HelpCircle,
  Database,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

const AnalyticsOverview = ({ stats }) => {
  if (!stats) return null;

  const { documents, chat, users, categories, vectorDatabase, recentActivity } = stats;

  return (
    <div className="space-y-8">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Documents"
          value={documents?.total || 0}
          subtitle={`${documents?.processed || 0} processed • ${documents?.failed || 0} failed`}
          icon={FileText}
          color="indigo"
        />

        <StatCard
          title="Questions Answered"
          value={chat?.totalQuestions || 0}
          subtitle={`${chat?.answered || 0} grounded answers`}
          icon={MessageSquare}
          color="emerald"
        />

        <StatCard
          title="Unknown Inquiries"
          value={chat?.unknown || 0}
          subtitle="Refused to hallucinate safely"
          icon={HelpCircle}
          color="amber"
        />

        <StatCard
          title="Active Students"
          value={users?.students || 0}
          subtitle={`${users?.total || 0} registered campus users`}
          icon={Users}
          color="sky"
        />
      </div>

      {/* Second Row: Vector Index Stats & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Knowledge Vector DB Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Vector Store Status</h4>
              <p className="text-[11px] text-slate-400">Pinecone / Semantic Embeddings</p>
            </div>
          </div>

          <div className="space-y-3 pt-2 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Storage Provider:</span>
              <span className="font-medium text-slate-200">{vectorDatabase?.provider || 'Pinecone'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Total Indexed Vectors:</span>
              <span className="font-mono font-semibold text-indigo-400">
                {documents?.totalChunks || vectorDatabase?.totalVectors || 0}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Embedding Dimensions:</span>
              <span className="font-mono text-slate-200">1536</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400">Avg Retrieval Score:</span>
              <span className="font-mono text-emerald-400 font-semibold">
                {Math.round((chat?.averageScore || 0.88) * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Knowledge Base by Category</h4>
              <p className="text-[11px] text-slate-400">Document counts and semantic chunks</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            {categories && categories.length > 0 ? (
              categories.map((cat, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1"
                >
                  <p className="font-medium text-xs text-slate-200 truncate">{cat.name}</p>
                  <p className="text-[11px] text-indigo-400 font-mono">
                    {cat.documentCount} docs • {cat.chunkCount} chunks
                  </p>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-6 text-slate-500 text-xs">
                No categorized documents yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Student Questions */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm">Recent Student Inquiries</h4>
            <p className="text-[11px] text-slate-400">Real-time student chat log</p>
          </div>
        </div>

        <div className="space-y-2">
          {recentActivity && recentActivity.length > 0 ? (
            recentActivity.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="text-slate-200 font-medium">{item.question}</p>
                  <p className="text-[11px] text-slate-500">
                    Asked by {item.user} ({item.email})
                  </p>
                </div>
                <span className="text-[10px] text-slate-500 flex-shrink-0">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-slate-500 text-xs">
              No recent questions logged.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsOverview;
