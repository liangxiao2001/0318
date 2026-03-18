import React, { useState } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Loader2, ChevronDown, ChevronUp, Star, Volume2, Brain, Globe, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NameGenerator = () => {
  const [featureDescription, setFeatureDescription] = useState("");
  const [brandTone, setBrandTone] = useState("");
  const [targetUsers, setTargetUsers] = useState([]);
  const [customTargetUser, setCustomTargetUser] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [filterType, setFilterType] = useState("all");

  const brandToneOptions = [
    { value: "professional", label: "专业严谨" },
    { value: "youthful", label: "年轻活力" },
    { value: "tech", label: "科技未来" },
    { value: "warm", label: "温暖亲民" },
    { value: "minimal", label: "简约现代" },
    { value: "creative", label: "创意趣味" },
  ];

  const targetUserOptions = [
    "C端用户",
    "B端企业",
    "内部员工",
    "开发者",
    "老年人",
    "青少年",
    "专业人士",
    "创业者",
  ];

  const typeLabels = {
    direct: "直白型",
    metaphor: "隐喻型",
    emotional: "情感型",
    verb: "动词型",
  };

  const typeColors = {
    direct: "bg-blue-100 text-blue-700 border-blue-200",
    metaphor: "bg-purple-100 text-purple-700 border-purple-200",
    emotional: "bg-pink-100 text-pink-700 border-pink-200",
    verb: "bg-green-100 text-green-700 border-green-200",
  };

  const handleTargetUserToggle = (user) => {
    setTargetUsers(prev => 
      prev.includes(user) 
        ? prev.filter(u => u !== user)
        : [...prev, user]
    );
  };

  const addCustomTargetUser = () => {
    if (customTargetUser && !targetUsers.includes(customTargetUser)) {
      setTargetUsers(prev => [...prev, customTargetUser]);
      setCustomTargetUser("");
    }
  };

  const generateNames = async () => {
    if (!featureDescription.trim()) {
      alert("请填写功能描述");
      return;
    }

    setLoading(true);
    try {
      const prompt = `你是一位专业的产品命名专家。请根据以下信息生成10个产品功能命名方案：

功能描述：${featureDescription}
品牌调性：${brandTone || "未指定"}
目标用户：${targetUsers.join("、") || "未指定"}

请按照以下格式生成命名方案（必须是JSON格式）：

{
  "names": [
    {
      "name": "命名名称",
      "type": "direct|metaphor|emotional|verb",
      "reasoning": "命名理由（50-100字）",
      "feasibility": {
        "pronunciation": "easy|medium|hard",
        "memorability": "easy|medium|hard",
        "trademarkRisk": "low|medium|high",
        "trademarkAdvice": "商标注册建议（30-50字）"
      },
      "scores": {
        "creativity": 1-10,
        "memorability": 1-10,
        "brandFit": 1-10,
        "globalPotential": 1-10
      }
    }
  ]
}

要求：
1. 每种类型（直白型/隐喻型/情感型/动词型）至少生成2个
2. 命名要简洁、易读、有辨识度
3. 理由要充分，说明命名的巧妙之处
4. 评分要客观合理，确保不同命名有明显区分

请直接返回JSON，不要有任何其他说明文字。`;

      const { data, error } = await supabase.functions.invoke('nocode-friday-ai', {
        body: { content: prompt }
      });

      if (error) throw error;

      // 解析返回的JSON
      const jsonMatch = data.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setResults(parsed.names.map((item, idx) => ({
          ...item,
          id: idx + 1,
          scores: {
            ...item.scores,
            overall: ((item.scores.creativity + item.scores.memorability + item.scores.brandFit + item.scores.globalPotential) / 4).toFixed(1)
          }
        })));
      }
    } catch (error) {
      console.error('生成失败:', error);
      alert("生成失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = filterType === "all" 
    ? results 
    : results.filter(r => r.type === filterType);

  const renderScoreBar = (label, value, icon) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 text-gray-600">
          {icon}
          {label}
        </span>
        <span className="font-semibold text-gray-800">{value}/10</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
          style={{ width: `${value * 10}%` }}
        />
      </div>
    </div>
  );

  const renderFeasibilityIcon = (value, type) => {
    const colors = {
      easy: "text-green-600",
      medium: "text-yellow-600", 
      hard: "text-red-600"
    };
    const labels = {
      easy: "容易",
      medium: "中等",
      hard: "困难"
    };
    return (
      <Badge variant="outline" className={colors[value]}>
        {labels[value]}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                产品功能命名生成器
              </h1>
              <p className="text-sm text-gray-600">让每个功能都拥有一个好名字</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Input Section */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">📝 输入信息</CardTitle>
            <CardDescription>请填写功能相关信息，AI将为您生成专业命名方案</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Feature Description */}
            <div className="space-y-2">
              <Label htmlFor="feature" className="text-base font-semibold">
                功能描述 <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="feature"
                placeholder="例如：一个帮助用户自动生成产品功能命名的AI工具，支持多种命名风格，提供专业的可行性评估和评分..."
                value={featureDescription}
                onChange={(e) => setFeatureDescription(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Brand Tone & Target Users */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Brand Tone */}
              <div className="space-y-2">
                <Label className="text-base font-semibold">🎨 品牌调性（可选）</Label>
                <Select value={brandTone} onValueChange={setBrandTone}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择品牌调性" />
                  </SelectTrigger>
                  <SelectContent>
                    {brandToneOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Target Users */}
              <div className="space-y-2">
                <Label className="text-base font-semibold">👥 目标用户</Label>
                <div className="flex flex-wrap gap-2">
                  {targetUserOptions.map(user => (
                    <Badge
                      key={user}
                      variant={targetUsers.includes(user) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => handleTargetUserToggle(user)}
                    >
                      {user}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="自定义用户群体"
                    value={customTargetUser}
                    onChange={(e) => setCustomTargetUser(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addCustomTargetUser()}
                    className="flex-1"
                  />
                  <Button variant="outline" onClick={addCustomTargetUser}>添加</Button>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <Button 
              onClick={generateNames}
              disabled={loading}
              className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  AI 正在生成命名方案...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  生成命名方案
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">📊 生成结果</CardTitle>
                    <CardDescription>共生成 {results.length} 个命名方案</CardDescription>
                  </div>
                  <Tabs value={filterType} onValueChange={setFilterType}>
                    <TabsList>
                      <TabsTrigger value="all">全部</TabsTrigger>
                      <TabsTrigger value="direct">直白型</TabsTrigger>
                      <TabsTrigger value="metaphor">隐喻型</TabsTrigger>
                      <TabsTrigger value="emotional">情感型</TabsTrigger>
                      <TabsTrigger value="verb">动词型</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {filteredResults.map((result, index) => (
                      <motion.div
                        key={result.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className={`hover:shadow-lg transition-all cursor-pointer border-2 ${expandedCard === result.id ? 'border-blue-300' : 'border-transparent'}`}>
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="text-2xl font-bold text-gray-800">{result.name}</h3>
                                  <Badge className={typeColors[result.type]}>
                                    {typeLabels[result.type]}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                  <span className="text-lg font-semibold">{result.scores.overall}</span>
                                  <span className="text-sm text-gray-500">/10</span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setExpandedCard(expandedCard === result.id ? null : result.id)}
                              >
                                {expandedCard === result.id ? <ChevronUp /> : <ChevronDown />}
                              </Button>
                            </div>
                          </CardHeader>
                          
                          <AnimatePresence>
                            {expandedCard === result.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                              >
                                <CardContent className="pt-0 space-y-4">
                                  {/* Reasoning */}
                                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                                    <p className="text-sm font-medium text-gray-700 mb-1">💡 命名理由</p>
                                    <p className="text-sm text-gray-600">{result.reasoning}</p>
                                  </div>

                                  {/* Feasibility */}
                                  <div>
                                    <p className="text-sm font-medium text-gray-700 mb-2">✅ 可行性评估</p>
                                    <div className="grid grid-cols-3 gap-2 text-xs">
                                      <div className="p-2 bg-gray-50 rounded text-center">
                                        <Volume2 className="w-4 h-4 mx-auto mb-1 text-gray-500" />
                                        <p className="text-gray-600">发音</p>
                                        {renderFeasibilityIcon(result.feasibility.pronunciation)}
                                      </div>
                                      <div className="p-2 bg-gray-50 rounded text-center">
                                        <Brain className="w-4 h-4 mx-auto mb-1 text-gray-500" />
                                        <p className="text-gray-600">记忆</p>
                                        {renderFeasibilityIcon(result.feasibility.memorability)}
                                      </div>
                                      <div className="p-2 bg-gray-50 rounded text-center">
                                        <Shield className="w-4 h-4 mx-auto mb-1 text-gray-500" />
                                        <p className="text-gray-600">商标</p>
                                        {renderFeasibilityIcon(result.feasibility.trademarkRisk)}
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2 italic">
                                      💼 {result.feasibility.trademarkAdvice}
                                    </p>
                                  </div>

                                  {/* Scores */}
                                  <div>
                                    <p className="text-sm font-medium text-gray-700 mb-2">📊 综合评分</p>
                                    <div className="space-y-2">
                                      {renderScoreBar("创意性", result.scores.creativity, <Sparkles className="w-3 h-3" />)}
                                      {renderScoreBar("易记性", result.scores.memorability, <Brain className="w-3 h-3" />)}
                                      {renderScoreBar("品牌契合度", result.scores.brandFit, <Star className="w-3 h-3" />)}
                                      {renderScoreBar("国际化潜力", result.scores.globalPotential, <Globe className="w-3 h-3" />)}
                                    </div>
                                  </div>
                                </CardContent>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Evaluation Framework */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">📚 命名评估框架说明</CardTitle>
            <CardDescription>了解我们的专业命名评估体系</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="types" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="types">命名类型</TabsTrigger>
                <TabsTrigger value="feasibility">可行性评估</TabsTrigger>
                <TabsTrigger value="scoring">评分维度</TabsTrigger>
              </TabsList>
              
              <TabsContent value="types" className="space-y-4 mt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Badge className={typeColors.direct}>直白型</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600">
                        直接描述功能本质，让用户一眼就能理解功能用途。适合工具型、效率型产品。
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        示例：智能翻译、云存储、数据备份
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Badge className={typeColors.metaphor}>隐喻型</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600">
                        借用熟悉概念或形象，让用户产生联想和记忆点。适合有品牌调性的产品。
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        示例：银河（知识图谱）、蒲公英（内容分发）、灯塔（数据导航）
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Badge className={typeColors.emotional}>情感型</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600">
                        融入情感元素，建立用户与产品的情感连接。适合C端产品、生活方式类应用。
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        示例：陪伴、日记、时光机、温暖
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Badge className={typeColors.verb}>动词型</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600">
                        以动词为核心，强调功能和行动，传递明确的使用预期。适合操作型功能。
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        示例：发现、探索、连接、创造
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="feasibility" className="space-y-4 mt-4">
                <div className="space-y-3">
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                    <div className="flex items-start gap-3">
                      <Volume2 className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-gray-800">发音难易度</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          评估命名的发音难度，包括音节复杂度、生僻字、多音字等因素。
                          简单易读的名称更容易传播。
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100">
                    <div className="flex items-start gap-3">
                      <Brain className="w-5 h-5 text-purple-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-gray-800">记忆难度</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          评估命名的记忆难度，包括长度、独特性、联想度等。
                          容易记忆的名称能提升用户留存和口碑传播。
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gradient-to-r from-pink-50 to-orange-50 rounded-lg border border-pink-100">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-pink-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-gray-800">商标注册风险</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          初步评估名称的商标注册可行性，提供注册建议。
                          需要注意的是，最终能否注册需以官方查询结果为准。
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="scoring" className="space-y-4 mt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-5 h-5 text-yellow-600" />
                      <h4 className="font-semibold text-gray-800">创意性</h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      评估命名的独特性和创新程度。高创意性的名称能脱颖而出，建立品牌差异化。
                    </p>
                  </div>
                  
                  <div className="p-4 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-5 h-5 text-green-600" />
                      <h4 className="font-semibold text-gray-800">易记性</h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      评估用户记忆和识别命名的容易程度。易记的名称有利于口碑传播和品牌建设。
                    </p>
                  </div>
                  
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-5 h-5 text-blue-600" />
                      <h4 className="font-semibold text-gray-800">品牌契合度</h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      评估命名与品牌调性、目标用户、产品定位的匹配程度。契合度高的名称能强化品牌认知。
                    </p>
                  </div>
                  
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Globe className="w-5 h-5 text-purple-600" />
                      <h4 className="font-semibold text-gray-800">国际化潜力</h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      评估命名在国际市场的适用性，包括跨文化理解和多语言发音友好度。
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Example Scenarios */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">🎯 示例场景</CardTitle>
            <CardDescription>查看三个不同产品场景的命名案例</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
                <h4 className="font-semibold text-gray-800 mb-2">场景1：AI写作助手工具</h4>
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">功能：</span>帮助用户快速生成文章、文案，支持多种写作风格和场景
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">品牌调性：</span>科技未来
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">目标用户：</span>C端用户、创业者、自媒体人
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">推荐命名：</span>
                  <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-200">智写（直白型）</Badge>
                  <Badge className="ml-2 bg-purple-100 text-purple-700 border-purple-200">墨灵（隐喻型）</Badge>
                  <Badge className="ml-2 bg-pink-100 text-pink-700 border-pink-200">灵感工坊（情感型）</Badge>
                </p>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                <h4 className="font-semibold text-gray-800 mb-2">场景2：企业协同办公平台</h4>
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">功能：</span>企业内部协作工具，支持文档共享、即时通讯、任务管理
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">品牌调性：</span>专业严谨
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">目标用户：</span>B端企业、内部员工
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">推荐命名：</span>
                  <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-200">协同云（直白型）</Badge>
                  <Badge className="ml-2 bg-purple-100 text-purple-700 border-purple-200">枢纽（隐喻型）</Badge>
                  <Badge className="ml-2 bg-green-100 text-green-700 border-green-200">联结（动词型）</Badge>
                </p>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100">
                <h4 className="font-semibold text-gray-800 mb-2">场景3：健康管理小程序</h4>
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">功能：</span>记录运动数据、饮食日志、睡眠质量，提供健康建议
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">品牌调性：</span>温暖亲民
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">目标用户：</span>C端用户、老年人、关注健康人群
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">推荐命名：</span>
                  <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-200">健康管家（直白型）</Badge>
                  <Badge className="ml-2 bg-purple-100 text-purple-700 border-purple-200">阳光（隐喻型）</Badge>
                  <Badge className="ml-2 bg-pink-100 text-pink-700 border-pink-200">陪伴（情感型）</Badge>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NameGenerator;
