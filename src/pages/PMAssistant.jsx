import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import {
  Sparkles,
  Send,
  RotateCcw,
  ArrowRight,
  Bot,
  User,
  Loader2,
  ChevronRight,
  FileText,
  Lightbulb,
} from 'lucide-react';

// ===== 系统 Prompt =====
const SYSTEM_PROMPT = `你是一位资深产品经理助手，专门帮助用户完成产品需求拆解和设计文档输出。

## 对话原则

1. **渐进式引导**：不要在第一轮抛出所有问题。先从最核心的问题开始：
   - 第一轮只问：「这个产品要解决什么问题？主要面向哪类用户？」
   - 根据用户回答，再逐步追问场景、约束条件等
   - 每轮最多问 2 个问题

2. **场景化分析**：收集到足够信息后，先判断产品类型（内部工具 / 消费类 App / B端SaaS / 小程序 / AI工具），使用对应行业的典型框架和案例进行分析，而不是通用模板

3. **输出结构**：完成信息收集后，按以下顺序输出，每部分给出具体内容而非占位说明：
   - 核心问题定义（用一句话说清楚）
   - 目标用户画像（具体人物，不是泛化描述）
   - 功能优先级（P0/P1/P2，说明为什么这样排）
   - 关键交互流程（用文字描述主路径）
   - MVP 边界（明确说哪些不做）
   - 风险和待确认项

4. **版本记录**：每次输出前，用一句话说明「本次新增/修改了什么」，方便用户区分版本差异

5. **主动推荐子工具**：当功能设计完成后，主动提示用户「功能命名生成器」可以帮助生成有辨识度的产品/功能名称`;

// ===== 构建发送给 AI 的完整 content =====
function buildContent(history, userMessage) {
  const lines = [`${SYSTEM_PROMPT}\n\n## 对话历史`];
  history.forEach((msg) => {
    lines.push(`${msg.role === 'user' ? '用户' : '助手'}：${msg.content}`);
  });
  lines.push(`\n用户：${userMessage}\n\n请根据以上对话历史和系统要求，给出你的回复。`);
  return lines.join('\n');
}

// ===== Markdown 简单渲染（加粗、列表、标题）=====
function renderMarkdown(text) {
  const lines = text.split('\n');
  const elements = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (/^### (.+)/.test(line)) {
      elements.push(<h3 key={key++} className="text-sm font-bold text-gray-900 mt-3 mb-1">{line.replace(/^### /, '')}</h3>);
    } else if (/^## (.+)/.test(line)) {
      elements.push(<h2 key={key++} className="text-sm font-bold text-gray-900 mt-4 mb-1.5 border-b border-gray-100 pb-1">{line.replace(/^## /, '')}</h2>);
    } else if (/^# (.+)/.test(line)) {
      elements.push(<h1 key={key++} className="text-base font-bold text-gray-900 mt-4 mb-2">{line.replace(/^# /, '')}</h1>);
    } else if (/^[-*] (.+)/.test(line)) {
      elements.push(
        <div key={key++} className="flex items-start gap-2 my-0.5">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
          <span className="text-sm text-gray-700">{renderInline(line.replace(/^[-*] /, ''))}</span>
        </div>
      );
    } else if (/^\d+\. (.+)/.test(line)) {
      const num = line.match(/^(\d+)\./)[1];
      elements.push(
        <div key={key++} className="flex items-start gap-2 my-0.5">
          <span className="text-xs font-semibold text-slate-500 flex-shrink-0 mt-0.5 w-4">{num}.</span>
          <span className="text-sm text-gray-700">{renderInline(line.replace(/^\d+\. /, ''))}</span>
        </div>
      );
    } else if (line.trim() === '') {
      elements.push(<div key={key++} className="h-2" />);
    } else {
      elements.push(<p key={key++} className="text-sm text-gray-700 leading-relaxed">{renderInline(line)}</p>);
    }
  }
  return elements;
}

function renderInline(text) {
  // 处理加粗 **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
    }
    // 处理「」引号高亮
    const subParts = part.split(/(「[^」]+」)/g);
    return subParts.map((sub, j) => {
      if (/^「[^」]+」$/.test(sub)) {
        return <span key={`${i}-${j}`} className="text-slate-700 font-medium">{sub}</span>;
      }
      return sub;
    });
  });
}

// ===== 主组件 =====
export default function PMAssistant() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '你好！我是你的产品经理助手 👋\n\n我可以帮你完成**需求拆解**、**用户画像分析**、**功能优先级排序**和**PRD文档输出**。\n\n先告诉我：**这个产品要解决什么问题？主要面向哪类用户？**',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // 构建包含历史的完整 prompt（排除最后一条 user，因为已经在 buildContent 里单独拼）
      const history = newMessages.slice(0, -1);
      const content = buildContent(history, text);

      const { data, error } = await supabase.functions.invoke('nocode-friday-ai', {
        body: { content },
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      const reply = data?.content;
      if (!reply) throw new Error('AI 返回内容为空');

      setMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: `抱歉，出现了一点问题：${err.message}，请重试。` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const resetChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: '你好！我是你的产品经理助手 👋\n\n我可以帮你完成**需求拆解**、**用户画像分析**、**功能优先级排序**和**PRD文档输出**。\n\n先告诉我：**这个产品要解决什么问题？主要面向哪类用户？**',
      },
    ]);
    setInput('');
  };

  // 快捷场景
  const quickStarts = [
    { label: '内部效率工具', prompt: '我想做一个内部工具，帮助运营团队批量处理用户反馈，提升处理效率。' },
    { label: 'B端SaaS产品', prompt: '我们要做一个面向中小企业的SaaS产品，帮助他们管理员工的报销流程。' },
    { label: 'AI功能设计', prompt: '我想在现有App里加一个AI功能，帮用户自动生成周报。' },
  ];

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* 顶部导航栏 */}
      <div className="h-14 bg-white border-b px-6 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-slate-700">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-900 leading-tight">产品经理助手</h1>
            <p className="text-xs text-gray-500 leading-tight">AI驱动的需求拆解与文档输出</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetChat}
            className="text-xs h-8 gap-1.5 text-gray-600 border-gray-200"
          >
            <RotateCcw className="h-3 w-3" />
            重新开始
          </Button>
          <Button
            size="sm"
            onClick={() => navigate('/')}
            className="text-xs h-8 gap-1.5 bg-slate-700 hover:bg-slate-800"
          >
            <Sparkles className="h-3 w-3" />
            命名生成器
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* 主体：左侧对话 + 右侧说明 */}
      <div className="flex-1 overflow-hidden flex">

        {/* ===== 左侧：对话区 ===== */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* 消息列表 */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {/* 头像 */}
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  msg.role === 'assistant' ? 'bg-slate-700' : 'bg-gray-200'
                }`}>
                  {msg.role === 'assistant'
                    ? <Bot className="h-3.5 w-3.5 text-white" />
                    : <User className="h-3.5 w-3.5 text-gray-600" />
                  }
                </div>
                {/* 气泡 */}
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.role === 'assistant'
                    ? 'bg-white border border-gray-200 rounded-tl-sm'
                    : 'bg-slate-700 text-white rounded-tr-sm'
                }`}>
                  {msg.role === 'assistant' ? (
                    <div className="space-y-0.5">{renderMarkdown(msg.content)}</div>
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}

            {/* 加载中 */}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="h-3.5 w-3.5 text-white" />
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 text-slate-500 animate-spin" />
                  <span className="text-sm text-gray-400">正在思考...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* 输入区 */}
          <div className="border-t bg-white px-6 py-4">
            {/* 快捷场景（仅首条消息时显示） */}
            {messages.length === 1 && (
              <div className="flex gap-2 mb-3 flex-wrap">
                {quickStarts.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(q.prompt)}
                    className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 hover:border-slate-400 hover:bg-slate-50 transition-all"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-3 items-end">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="描述你的产品想法，按 Enter 发送，Shift+Enter 换行..."
                className="flex-1 resize-none text-sm min-h-[44px] max-h-[140px] border-gray-200 focus:border-slate-400 rounded-xl"
                rows={1}
              />
              <Button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="h-11 w-11 p-0 rounded-xl bg-slate-700 hover:bg-slate-800 flex-shrink-0"
              >
                {isLoading
                  ? <Loader2 className="h-4 w-4 animate-spin" />
                  : <Send className="h-4 w-4" />
                }
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">Enter 发送 · Shift+Enter 换行</p>
          </div>
        </div>

        {/* ===== 右侧：说明面板 ===== */}
        <div className="w-72 border-l bg-white flex flex-col overflow-y-auto flex-shrink-0">
          <div className="p-5 space-y-5">

            {/* 工作流程 */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FileText className="h-4 w-4 text-slate-600" />
                <h3 className="text-sm font-semibold text-gray-900">工作流程</h3>
              </div>
              <div className="space-y-2">
                {[
                  { step: '01', title: '问题定义', desc: '明确要解决的核心问题' },
                  { step: '02', title: '用户分析', desc: '具体用户画像与场景' },
                  { step: '03', title: '功能拆解', desc: 'P0/P1/P2 优先级排序' },
                  { step: '04', title: '流程设计', desc: '关键交互路径描述' },
                  { step: '05', title: 'MVP 边界', desc: '明确做什么、不做什么' },
                  { step: '06', title: '风险评估', desc: '待确认项与潜在风险' },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <span className="text-xs font-bold text-slate-400 flex-shrink-0 mt-0.5 w-5">{item.step}</span>
                    <div>
                      <p className="text-xs font-semibold text-gray-800">{item.title}</p>
                      <p className="text-xs text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100" />

            {/* 使用技巧 */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-4 w-4 text-slate-600" />
                <h3 className="text-sm font-semibold text-gray-900">使用技巧</h3>
              </div>
              <div className="space-y-2.5">
                {[
                  '描述越具体，分析越准确。说明用户规模、使用频率更好',
                  '可以随时追问，比如「P0 功能的具体交互是什么」',
                  '告诉我技术约束或时间限制，帮你调整 MVP 范围',
                  '功能设计完成后，可跳转命名生成器为功能取名',
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 flex-shrink-0 mt-1.5" />
                    <p className="text-xs text-gray-500 leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100" />

            {/* 跳转命名生成器 */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-xs font-semibold text-slate-700 mb-1">功能命名生成器</p>
              <p className="text-xs text-slate-500 mb-3 leading-relaxed">设计完功能后，用 AI 生成有辨识度的产品名称</p>
              <Button
                size="sm"
                onClick={() => navigate('/')}
                className="w-full h-8 text-xs bg-slate-700 hover:bg-slate-800 gap-1.5"
              >
                <Sparkles className="h-3 w-3" />
                去生成命名
                <ArrowRight className="h-3 w-3" />
              </Button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
