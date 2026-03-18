import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Sparkles,
  Target,
  Users,
  MessageSquare,
  Zap,
  Heart,
  BookOpen,
  Info,
  Lightbulb,
  ArrowLeft,
  FileText,
  RefreshCw,
  ChevronRight,
  ChevronDown,
  CheckCircle,
  Globe,
  Star,
  Copy,
  Download,
  Check } from
'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// 示例场景数据
const EXAMPLE_SCENARIOS = [
{
  id: 1,
  title: "智能客服助手",
  shortDesc: "一个帮助用户自动整理邮件的AI助手",
  description: "一个基于AI的智能客服系统，能够自动回答用户问题、转接人工客服、记录对话历史，支持多轮对话和情感识别",
  brandTone: "专业严谨",
  targetUsers: ["C端用户", "客服团队"],
  language: "chinese",
  icon: MessageSquare,
  color: "bg-blue-100 text-blue-600"
},
{
  id: 2,
  title: "专注模式",
  shortDesc: "一个帮助用户屏蔽干扰的专注工具",
  description: "一个在线协作白板工具，支持多人实时编辑、sticky notes、流程图绘制、头脑风暴、视频会议集成",
  brandTone: "年轻活力",
  targetUsers: ["B端企业", "设计团队", "产品团队"],
  language: "chinese",
  icon: Target,
  color: "bg-orange-100 text-orange-600"
},
{
  id: 3,
  title: "智能记账",
  shortDesc: "一个能够自动识别消费场景的记账功能",
  description: "一个帮助用户养成健康习惯的应用，支持喝水提醒、运动打卡、睡眠记录、饮食习惯分析，带有游戏化激励机制",
  brandTone: "温暖亲民",
  targetUsers: ["C端用户", "健康关注者"],
  language: "chinese",
  icon: Star,
  color: "bg-yellow-100 text-yellow-600"
}];


// 品牌调性选项
const BRAND_TONES = [
{ value: 'professional', label: '专业严谨' },
{ value: 'youthful', label: '年轻活力' },
{ value: 'tech', label: '科技未来' },
{ value: 'warm', label: '温暖亲民' },
{ value: 'minimal', label: '简约现代' }];


// 命名类型配置
const NAME_TYPES = {
  direct: { label: '直白型', icon: Target, desc: '直接描述功能特点' },
  metaphor: { label: '隐喻型', icon: Lightbulb, desc: '使用比喻和联想' },
  emotional: { label: '情感型', icon: Heart, desc: '传递情感价值' },
  verb: { label: '动词型', icon: Zap, desc: '强调行动和互动' }
};

// 评估框架数据
const FRAMEWORK_TABS = ['评估维度', '命名类型', '最佳实践'];

const EVALUATION_DIMENSIONS = [
{
  title: '发音难度',
  desc: '评估名称的发音流畅度和语音美感',
  points: ['音节数量适中（2-4个）', '声调搭配和谐', '无生僻字或拗口组合', '易于口头传播']
},
{
  title: '记忆难度',
  desc: '评估名称的认知负担和记忆粘性',
  points: ['语义清晰易懂', '与功能有关联性', '具有画面感或故事性', '避免与常见词混淆']
},
{
  title: '商标可行性',
  desc: '评估名称的商标注册可能性',
  points: ['避免通用词汇', '具有显著性', '无明显侵权风险', '建议查询商标数据库']
},
{
  title: '品牌契合度',
  desc: '评估名称与品牌调性的匹配程度',
  points: ['符合品牌定位', '与目标用户共鸣', '传递正确的价值观', '与产品功能一致']
}];


const NAME_TYPE_DETAILS = [
{
  type: 'direct',
  label: '直白型',
  icon: Target,
  desc: '直接描述功能特点，清晰明了',
  examples: ['智能客服', '数据看板', '任务管理'],
  pros: '用户理解成本低，功能传达清晰',
  cons: '创意性较弱，差异化不足'
},
{
  type: 'metaphor',
  label: '隐喻型',
  icon: Lightbulb,
  desc: '使用比喻或联想，富有创意',
  examples: ['小管家', '智慧眼', '数字大脑'],
  pros: '富有想象力，品牌记忆点强',
  cons: '需要用户理解联想逻辑'
},
{
  type: 'emotional',
  label: '情感型',
  icon: Heart,
  desc: '传递情感价值，引发共鸣',
  examples: ['贴心助手', '温暖家', '守护者'],
  pros: '情感连接强，用户认同感高',
  cons: '功能传达不够直接'
},
{
  type: 'verb',
  label: '动词型',
  icon: Zap,
  desc: '以动词为核心，强调行动',
  examples: ['发现', '探索', '连接'],
  pros: '简洁有力，行动感强',
  cons: '过于简短可能缺乏辨识度'
}];


const BEST_PRACTICES = [
{
  title: '简洁原则',
  desc: '命名应简洁易记，通常2-4个字为佳，避免过长或复杂的组合'
},
{
  title: '差异化原则',
  desc: '在同类产品中具有独特性，避免与竞品命名过于相似'
},
{
  title: '场景化原则',
  desc: '命名应能让用户快速联想到使用场景，降低认知成本'
},
{
  title: '国际化原则',
  desc: '如有国际化需求，需考虑跨语言的发音和含义，避免文化冲突'
}];


const Index = () => {
  const [formData, setFormData] = useState({
    featureDescription: '',
    brandTone: '',
    targetUsers: [],
    language: 'chinese'
  });
  const [generatedNames, setGeneratedNames] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedName, setSelectedName] = useState(null);
  const [userInput, setUserInput] = useState('');
  const [frameworkTab, setFrameworkTab] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [frameworkOpen, setFrameworkOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  // AI 生成命名
  const generateNames = async () => {
    if (!formData.featureDescription.trim()) {
      toast.error('请填写功能描述');
      return;
    }
    setIsGenerating(true);
    try {
      const isEnglish = formData.language === 'english';

      const prompt = isEnglish ?
      `You are a product naming expert. Generate exactly 10 English product names.

Feature: ${formData.featureDescription}
Brand Tone: ${formData.brandTone || 'Professional'}
Target Users: ${formData.targetUsers.join(', ')}

IMPORTANT: Return ONLY a valid JSON array. No markdown, no explanation, no extra text.
Each item must follow this exact structure:
{"name":"ExampleName","type":"direct","reasoning":"reason here","feasibility":{"pronunciation":"easy","memorability":"easy","trademarkRisk":"low","trademarkAdvice":"advice here"},"scores":{"creativity":8,"memorability":7,"brandFit":8,"globalPotential":7,"overall":7.5}}

Types: "direct", "metaphor", "emotional", "verb"
Levels: "easy"/"medium"/"hard" for pronunciation/memorability, "low"/"medium"/"high" for trademarkRisk` :
      `你是产品命名专家。请生成10个中文产品名称。

功能描述：${formData.featureDescription}
品牌调性：${formData.brandTone || '专业严谨'}
目标用户：${formData.targetUsers.join('、')}

重要：只返回合法的JSON数组，不要有任何markdown标记、解释或多余文字。
每个元素必须严格遵循以下结构（所有字段名和字符串值都用双引号）：
{"name":"示例名","type":"direct","reasoning":"命名理由","feasibility":{"pronunciation":"easy","memorability":"easy","trademarkRisk":"low","trademarkAdvice":"建议"},"scores":{"creativity":8,"memorability":7,"brandFit":8,"globalPotential":7,"overall":7.5}}

type可选值："direct"、"metaphor"、"emotional"、"verb"
难度可选值："easy"/"medium"/"hard"，风险可选值："low"/"medium"/"high"`;

      const { data, error } = await supabase.functions.invoke('nocode-friday-ai', {
        body: { content: prompt }
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      let result = data?.content;
      if (!result) throw new Error('AI 返回内容为空，请重试');
      if (typeof result !== 'string') result = JSON.stringify(result);

      console.log('AI原始响应:', result);

      // 第一步：清理 markdown 代码块
      let cleanedResult = result.
      replace(/```json\s*/gi, '').
      replace(/```\s*/g, '').
      trim();

      // 第二步：替换中文引号为英文引号
      cleanedResult = cleanedResult.
      replace(/[\u201c\u201d\u2018\u2019]/g, '"').
      replace(/\u300c|\u300d/g, '"');

      // 第三步：提取 JSON 数组部分（贪婪匹配最外层数组）
      const jsonMatch = cleanedResult.match(/\[[\s\S]*\]/);
      if (jsonMatch) cleanedResult = jsonMatch[0];

      // 第四步：修复多余逗号
      cleanedResult = cleanedResult.replace(/,(\s*[}\]])/g, '$1');

      console.log('清理后内容:', cleanedResult);

      let names;
      try {
        names = JSON.parse(cleanedResult);
      } catch (e) {
        // 第五步：尝试逐行提取每个 JSON 对象（兜底）
        console.error('第一次解析失败:', e.message);
        try {
          // 匹配嵌套对象（支持 feasibility/scores 子对象）
          const objPattern = /\{(?:[^{}]|\{[^{}]*\})*\}/g;
          const objMatches = cleanedResult.match(objPattern);
          if (objMatches && objMatches.length > 0) {
            names = objMatches.
            map((obj) => {try {return JSON.parse(obj);} catch {return null;}}).
            filter((n) => n && n.name);
          }
        } catch (e2) {
          console.error('第二次解析失败:', e2.message);
        }
        if (!names || names.length === 0) {
          throw new Error(`JSON解析失败: ${e.message}`);
        }
      }

      setGeneratedNames(names);
      setShowResults(true);
      setSelectedName(names[0]);
      setFrameworkOpen(false);
      toast.success(`已生成 ${names.length} 个命名方案`);
    } catch (err) {
      console.error('生成失败:', err);
      toast.error('生成失败：' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  // 加载示例
  const loadExample = (scenario) => {
    setFormData({
      featureDescription: scenario.description,
      brandTone: scenario.brandTone,
      targetUsers: scenario.targetUsers,
      language: scenario.language
    });
    setUserInput(scenario.targetUsers.join('、'));
    toast.success('已加载示例场景');
  };

  // 筛选命名
  const filteredNames = selectedType === 'all' ?
  generatedNames :
  generatedNames.filter((n) => n.type === selectedType);

  // 复制全部命名方案
  const handleCopyAll = () => {
    const NAME_TYPE_LABELS = { direct: '直白型', metaphor: '隐喻型', emotional: '情感型', verb: '动词型' };
    const text = generatedNames.map((n, i) => {
      const typeLabel = NAME_TYPE_LABELS[n.type] || n.type;
      const score = n.scores?.overall?.toFixed(1) || 'N/A';
      return `${i + 1}. ${n.name}（${typeLabel}，综合得分 ${score}）\n   ${n.reasoning || ''}`;
    }).join('\n\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // 导出 CSV
  const handleExportCSV = () => {
    const NAME_TYPE_LABELS = { direct: '直白型', metaphor: '隐喻型', emotional: '情感型', verb: '动词型' };
    const FEASIBILITY_LABELS = { easy: '容易', medium: '中等', hard: '困难' };
    const RISK_LABELS = { low: '低风险', medium: '中风险', high: '高风险' };
    const headers = ['名称', '类型', '命名理由', '发音难度', '记忆难度', '商标风险', '商标建议', '创意性', '易记性', '品牌契合度', '国际化潜力', '综合得分'];
    const rows = generatedNames.map((n) => [
      n.name,
      NAME_TYPE_LABELS[n.type] || n.type,
      n.reasoning || '',
      FEASIBILITY_LABELS[n.feasibility?.pronunciation] || '',
      FEASIBILITY_LABELS[n.feasibility?.memorability] || '',
      RISK_LABELS[n.feasibility?.trademarkRisk] || '',
      n.feasibility?.trademarkAdvice || '',
      n.scores?.creativity ?? '',
      n.scores?.memorability ?? '',
      n.scores?.brandFit ?? '',
      n.scores?.globalPotential ?? '',
      n.scores?.overall ?? '',
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `命名方案_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 处理目标用户输入
  const handleTargetUsersChange = (value) => {
    setUserInput(value);
    const users = value.split(/[,、，]/).map((u) => u.trim()).filter((u) => u);
    setFormData({ ...formData, targetUsers: users });
  };

  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* 顶部标题栏 */}
      <div className="h-14 bg-white border-b px-6 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-slate-700">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-900 leading-tight">产品功能命名生成器</h1>
            <p className="text-xs text-gray-500 leading-tight">AI驱动的智能命名工具</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/pm-assistant')}
            className="text-xs h-8 gap-1.5 text-slate-700 border-slate-300 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5" />
            产品经理助手
          </Button>
          <Badge variant="outline" className="text-xs border-slate-300 text-slate-600">Beta</Badge>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-hidden flex">
        {/* ===== 左侧面板 ===== */}
        <div className="w-[380px] bg-white border-r flex flex-col flex-shrink-0">
          {/* 输入信息标题 */}
          <div className="px-6 pt-6 pb-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-slate-700"></div>
              <h2 className="text-base font-semibold text-gray-900">输入信息</h2>
            </div>

            {/* 快速开始 - 示例场景 */}
            <p className="text-xs text-gray-500 mb-3">快速开始 - 选择示例场景</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {EXAMPLE_SCENARIOS.map((scenario) => {
                const IconComponent = scenario.icon;
                return (
                  <button
                    key={scenario.id}
                    className="p-3 border border-gray-200 rounded-lg text-left hover:border-slate-400 hover:bg-slate-50 transition-all"
                    onClick={() => loadExample(scenario)}>
                    
                    <div className={`w-8 h-8 rounded-lg ${scenario.color} flex items-center justify-center mb-2`} style={{ borderTopColor: "#f7fee7", borderBottomColor: "#f7fee7", borderLeftColor: "#f7fee7", borderRightColor: "#f7fee7" }}>
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div className="text-xs font-medium text-gray-900 mb-1">{scenario.title}</div>
                    <div className="text-xs text-gray-500 line-clamp-2">{scenario.shortDesc}</div>
                  </button>);

              })}
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="text-xs text-gray-400">或自定义输入</span>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>
          </div>

          {/* 表单区域 */}
          <div className="flex-1 overflow-y-auto px-6 space-y-4">
            {/* 功能描述 */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-700">
                功能描述 <span className="text-red-500">*</span>
              </Label>
              <Textarea
                placeholder="一个能够自动识别消费场景、智能分类账单、生成财务报告的记账功能"
                value={formData.featureDescription}
                onChange={(e) => setFormData({ ...formData, featureDescription: e.target.value })}
                className="min-h-[90px] text-sm resize-none border-gray-300"
                maxLength={500} />
              
            </div>

            {/* 语言选择 */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-700">命名语言</Label>
              <Select
                value={formData.language}
                onValueChange={(value) => setFormData({ ...formData, language: value })}>
                
                <SelectTrigger className="h-9 border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="chinese">中文</SelectItem>
                  <SelectItem value="english">English</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 品牌调性 + 目标用户 并排 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-700">
                  品牌调性 <span className="text-xs text-gray-400 font-normal">（可选）</span>
                </Label>
                <Select
                  value={formData.brandTone}
                  onValueChange={(value) => setFormData({ ...formData, brandTone: value })}>
                  
                  <SelectTrigger className="h-9 border-gray-300 text-sm">
                    <SelectValue placeholder="可靠、清晰、贴心" />
                  </SelectTrigger>
                  <SelectContent>
                    {BRAND_TONES.map((tone) =>
                    <SelectItem key={tone.value} value={tone.label}>
                        {tone.label}
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-700">
                  目标用户 <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="年轻白领、家庭主妇..."
                  value={userInput}
                  onChange={(e) => handleTargetUsersChange(e.target.value)}
                  className="h-9 text-sm border-gray-300" />
                
              </div>
            </div>
          </div>

          {/* 生成按钮 */}
          <div className="px-6 py-5">
            <Button className="w-full h-11 bg-slate-800 hover:bg-slate-900 text-sm font-medium"

            onClick={() => generateNames()}
            disabled={!formData.featureDescription.trim() || isGenerating}>
              
              {isGenerating ?
              <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  AI 生成中...
                </> :

              <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  生成命名方案
                </>
              }
            </Button>
          </div>

        </div>

        {/* ===== 右侧面板 ===== */}
        <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* 上方：结果区域 或 空状态 */}
          {showResults && generatedNames.length > 0 ?
          <div className="bg-white rounded-xl border border-gray-200">
              {/* 结果标题栏 */}
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-semibold text-gray-900">生成结果</h3>
                  <span className="text-xs text-gray-500">{generatedNames.length} 个方案</span>
                  {/* 类型筛选 */}
                  <div className="flex gap-1">
                    <button
                    onClick={() => setSelectedType('all')}
                    className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                    selectedType === 'all' ?
                    'bg-gray-900 text-white' :
                    'text-gray-600 hover:bg-gray-100'}`
                    }>
                    
                      全部
                    </button>
                    {Object.entries(NAME_TYPES).map(([key, config]) =>
                  <button
                    key={key}
                    onClick={() => setSelectedType(key)}
                    className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                    selectedType === key ?
                    'bg-gray-900 text-white' :
                    'text-gray-600 hover:bg-gray-100'}`
                    }>
                    
                        {config.label}
                      </button>
                  )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {setShowResults(false);setGeneratedNames([]);}}
                  className="h-7 text-xs">
                    <ArrowLeft className="h-3 w-3 mr-1" />
                    重新输入
                  </Button>
                  <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyAll}
                  className="h-7 text-xs gap-1">
                    {copied ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                    {copied ? '已复制' : '复制全部'}
                  </Button>
                  <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportCSV}
                  className="h-7 text-xs gap-1">
                    <Download className="h-3 w-3" />
                    导出 CSV
                  </Button>
                  <Button
                  size="sm"
                  onClick={() => generateNames()}
                  disabled={isGenerating}
                  className="h-7 text-xs">
                    <RefreshCw className={`h-3 w-3 mr-1 ${isGenerating ? 'animate-spin' : ''}`} />
                    重新生成
                  </Button>
                </div>
              </div>

              <div className="flex" style={{ maxHeight: '420px' }}>
                {/* 命名列表 */}
                <div className="w-[220px] border-r border-gray-100 flex-shrink-0 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-xs h-8 pl-5">名称</TableHead>
                        <TableHead className="text-xs h-8">类型</TableHead>
                        <TableHead className="text-xs h-8 text-right pr-4">得分</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredNames.map((name, index) => {
                      const typeConfig = NAME_TYPES[name.type] || NAME_TYPES.direct;
                      return (
                        <TableRow
                          key={index}
                          className={`cursor-pointer hover:bg-gray-50 ${
                          selectedName === name ? 'bg-slate-50' : ''}`
                          }
                          onClick={() => setSelectedName(name)}>
                          
                            <TableCell className="font-medium text-sm pl-5">{name.name}</TableCell>
                            <TableCell className="text-xs text-gray-500">{typeConfig.label}</TableCell>
                            <TableCell className="text-right text-sm font-semibold text-slate-700 pr-4">
                              {name.scores?.overall?.toFixed(1) || 'N/A'}
                            </TableCell>
                          </TableRow>);

                    })}
                    </TableBody>
                  </Table>
                </div>

                {/* 命名详情 */}
                <div className="flex-1 p-5 overflow-y-auto">
                  {selectedName ?
                <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-bold mb-1">{selectedName.name}</h3>
                          <Badge variant="outline" className="text-xs">
                            {(NAME_TYPES[selectedName.type] || NAME_TYPES.direct).label}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-slate-700">
                            {selectedName.scores?.overall?.toFixed(1) || 'N/A'}
                          </div>
                          <div className="text-xs text-gray-500">综合得分</div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600">{selectedName.reasoning || '暂无说明'}</p>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-2.5 bg-gray-50 rounded-lg text-center">
                          <div className="text-xs text-gray-500 mb-1">发音</div>
                          <FeasibilityBadge level={selectedName.feasibility?.pronunciation} />
                        </div>
                        <div className="p-2.5 bg-gray-50 rounded-lg text-center">
                          <div className="text-xs text-gray-500 mb-1">记忆</div>
                          <FeasibilityBadge level={selectedName.feasibility?.memorability} />
                        </div>
                        <div className="p-2.5 bg-gray-50 rounded-lg text-center">
                          <div className="text-xs text-gray-500 mb-1">商标</div>
                          <RiskBadge level={selectedName.feasibility?.trademarkRisk} />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <ScoreBar label="创意性" score={selectedName.scores?.creativity || 0} />
                        <ScoreBar label="易记性" score={selectedName.scores?.memorability || 0} />
                        <ScoreBar label="品牌契合度" score={selectedName.scores?.brandFit || 0} />
                        <ScoreBar label="国际化潜力" score={selectedName.scores?.globalPotential || 0} />
                      </div>

                      {selectedName.feasibility?.trademarkAdvice &&
                  <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-gray-700">
                          💡 {selectedName.feasibility.trademarkAdvice}
                        </div>
                  }
                    </div> :

                <div className="h-full flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <FileText className="h-8 w-8 mx-auto mb-2 opacity-40" />
                        <p className="text-xs">点击左侧查看详情</p>
                      </div>
                    </div>
                }
                </div>
              </div>
            </div> : (

          /* 空状态 */
          <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Sparkles className="h-7 w-7 text-gray-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">开始生成命名方案</h3>
              <p className="text-sm text-gray-500 text-center max-w-xs">
                在左侧输入功能描述和目标用户，AI将为您生成10个专业的命名方案，并从多个维度进行评估
              </p>
            </div>)
          }

          {/* 下方：命名评估框架说明（可折叠） */}
          <div className="bg-white rounded-xl border border-gray-200">
            <button
              onClick={() => setFrameworkOpen((v) => !v)}
              className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors rounded-xl">
              
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-slate-600" />
                <h3 className="text-sm font-semibold text-gray-900">命名评估框架说明</h3>
              </div>
              <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${frameworkOpen ? 'rotate-180' : ''}`} />
            </button>

            {frameworkOpen &&
            <>
                <div className="border-t border-gray-100" />

                {/* 标签页 */}
                <div className="px-5 pt-4">
                  <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                    {FRAMEWORK_TABS.map((tab, i) =>
                  <button
                    key={i}
                    onClick={() => setFrameworkTab(i)}
                    className={`flex-1 py-2 text-xs font-medium transition-colors ${
                    frameworkTab === i ?
                    'bg-gray-900 text-white' :
                    'text-gray-600 hover:bg-gray-50'}`
                    }>
                      {tab}
                    </button>
                  )}
                  </div>
                </div>

                {/* 标签内容 */}
                <div className="p-5">
                  {frameworkTab === 0 &&
                <div className="grid grid-cols-2 gap-4">
                      {EVALUATION_DIMENSIONS.map((dim, i) =>
                  <div key={i} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <h4 className="text-sm font-semibold text-gray-900 mb-1">{dim.title}</h4>
                          <p className="text-xs text-gray-500 mb-3">{dim.desc}</p>
                          <ul className="space-y-1.5">
                            {dim.points.map((point, j) =>
                      <li key={j} className="flex items-center gap-2 text-xs text-gray-600">
                                <CheckCircle className="h-3 w-3 text-slate-500 flex-shrink-0" />
                                {point}
                              </li>
                      )}
                          </ul>
                        </div>
                  )}
                    </div>
                }

                  {frameworkTab === 1 &&
                <div className="grid grid-cols-2 gap-4">
                      {NAME_TYPE_DETAILS.map((type, i) => {
                    const IconComponent = type.icon;
                    return (
                      <div key={i} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="flex items-center gap-2 mb-2">
                              <IconComponent className="h-4 w-4 text-gray-600" />
                              <h4 className="text-sm font-semibold text-gray-900">{type.label}</h4>
                            </div>
                            <p className="text-xs text-gray-500 mb-3">{type.desc}</p>
                            <div className="flex flex-wrap gap-1 mb-3">
                              {type.examples.map((ex, j) =>
                          <Badge key={j} variant="outline" className="text-xs h-5">{ex}</Badge>
                          )}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-start gap-1.5 text-xs">
                                <span className="text-green-600 font-medium flex-shrink-0">优：</span>
                                <span className="text-gray-600">{type.pros}</span>
                              </div>
                              <div className="flex items-start gap-1.5 text-xs">
                                <span className="text-orange-500 font-medium flex-shrink-0">劣：</span>
                                <span className="text-gray-600">{type.cons}</span>
                              </div>
                            </div>
                          </div>);
                  })}
                    </div>
                }

                  {frameworkTab === 2 &&
                <div className="grid grid-cols-2 gap-4">
                      {BEST_PRACTICES.map((practice, i) =>
                  <div key={i} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-white">{i + 1}</span>
                            </div>
                            <h4 className="text-sm font-semibold text-gray-900">{practice.title}</h4>
                          </div>
                          <p className="text-xs text-gray-600">{practice.desc}</p>
                        </div>
                  )}
                    </div>
                }
                </div>
              </>
            }
          </div>
        </div>
        </div>
      </div>
    </div>);

};

// 可行性徽章组件
const FeasibilityBadge = ({ level }) => {
  const config = {
    easy: { label: '容易', className: 'bg-green-50 text-green-700 border-green-200' },
    medium: { label: '中等', className: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    hard: { label: '困难', className: 'bg-red-50 text-red-700 border-red-200' }
  };
  const { label, className } = config[level] || config.medium;
  return <Badge variant="outline" className={`text-xs ${className}`}>{label}</Badge>;
};

// 风险徽章组件
const RiskBadge = ({ level }) => {
  const config = {
    low: { label: '低风险', className: 'bg-green-50 text-green-700 border-green-200' },
    medium: { label: '中风险', className: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    high: { label: '高风险', className: 'bg-red-50 text-red-700 border-red-200' }
  };
  const { label, className } = config[level] || config.medium;
  return <Badge variant="outline" className={`text-xs ${className}`}>{label}</Badge>;
};

// 评分条组件
const ScoreBar = ({ label, score }) => {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{score}/10</span>
      </div>
      <Progress value={score * 10} className="h-1.5" />
    </div>);

};

export default Index;
