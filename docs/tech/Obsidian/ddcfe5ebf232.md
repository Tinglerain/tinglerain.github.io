# Dataview

<p>前置知识：</p>
<ul>
<li><a href="ec63cd596c79.html">Markdown Task Management</a></li>
<li><a href="bcf412543766.html">Link</a></li>
</ul>
<hr>


## 什么是Dataview {#section-4ed4a09c9fde}


<ul>
<li>一个<strong>查询引擎</strong>，用于从笔记中提取和展示数据</li>
<li>不是数据库，而是<strong>实时查询工具</strong>（查询结果随笔记内容变化）</li>
<li>支持两种查询语言：<strong>DQL</strong>（Dataview Query Language）和 <strong>DataviewJS</strong></li>
</ul>


## <strong>数据来源：元数据（Metadata）</strong> {#section-7cce3569043d}




###### 1.YAML Frontmatter（前置元数据） {#section-2fc6bf1e7319}


<pre><code>---
title: Task List
date: 2025-12-17
tags: [Obsidian, 学习]
---
</code></pre>


###### 2.Inline Fields（内联字段） {#section-3d908645a11e}


<pre><code class="language-text">今天要考英语quiz2😱
什么时候 :: 2025-12-17
重要吗 :: 很重要 
怎么做 :: 背单词
</code></pre>
<blockquote>
<p><strong><strong>注意</strong></strong><br>
要用两个冒号 <code>::</code> 且前后各空一格</p>
</blockquote>


###### 3.Implicit Fields（隐式字段） {#section-3792ad050c8d}


<p>这是本身就有的信息，不需要我们自己写：</p>
<ul>
<li><code>file.name</code> - 文件名</li>
<li><code>file.path</code> - 文件路径</li>
<li><code>file.size</code> - 文件大小</li>
<li><code>file.ctime</code> - 创建时间</li>
<li><code>file.mtime</code> - 修改时间</li>
<li><code>file.tags</code> - 文件中的标签</li>
<li><code>file.tasks</code> - 所有任务</li>
<li><code>file.inlinks</code> - 指向此文件的链接</li>
<li><code>file.outlinks</code> - 从此文件出去的链接</li>
</ul>


## 基本语法：DQL {#section-f17d306e97b3}




#### 1.查询结构 {#section-290305887afd}


<p>所有Dataview查询都包裹在代码块中：</p>
<pre><code>```dataview
查询类型
字段列表（TABLE 用）
FROM 数据源
WHERE 条件
SORT 排序
GROUP BY 分组
LIMIT 限制
```
</code></pre>


#### 2.查询类型 {#section-ca7fc9b9537f}




###### <code>LIST</code> - 列表 {#section-289b9018a5ab}


<pre><code>LIST
FROM #project
WHERE status != &quot;已完成&quot;
SORT file.mtime DESC
LIMIT 20
</code></pre>
<ul>
<li>扫描所有包含 <code>#project</code> 标签的文件</li>
<li>过滤掉 <code>status</code> 为&quot;已完成&quot;的文件</li>
<li>按修改时间降序排列</li>
<li>取前20条结果显示为链接列表</li>
</ul>


###### <code>TABLE</code> - 表格 {#section-10f45bb2a7b3}


<pre><code>TABLE
  file.link AS &quot;文档&quot;,
  round(progress * 100) + &quot;%&quot; AS &quot;进度&quot;,
  choice(due_date &lt;= date(today), &quot;⚠️ 逾期&quot;, &quot;🟢 正常&quot;) AS &quot;状态&quot;,
  dateformat(due_date, &quot;yyyy-MM-dd&quot;) AS &quot;截止日&quot;
FROM #task
WHERE !completed
SORT priority DESC, due_date ASC
</code></pre>
<p><strong>高级特性</strong>：</p>
<ul>
<li><strong>列别名</strong>：使用 <code>AS</code> 重命名列</li>
<li><strong>表达式列</strong>：在列定义中使用计算表达式</li>
<li><strong>条件格式化</strong>：使用 <code>choice()</code> 实现状态图标</li>
<li><strong>日期格式化</strong>：使用 <code>dateformat()</code> 自定义显示</li>
</ul>


###### <code>TASK</code> - 任务 {#section-2a1cf25100f1}


<pre><code>TASK
FROM &quot;Projects/&quot;
WHERE !completed
  AND (contains(tags, &quot;#urgent&quot;) OR due_date &lt;= date(today) + dur(3 days))
GROUP BY file.link
</code></pre>
<p><strong>任务特定字段</strong>：</p>
<ul>
<li><code>completed</code>：布尔值，是否完成</li>
<li><code>fullyCompleted</code>：布尔值，子任务是否全部完成</li>
<li><code>text</code>：任务文本内容</li>
<li><code>line</code>：所在行号</li>
<li><code>path</code>：文件路径</li>
<li><code>section</code>：所属章节</li>
<li><code>tags</code>：任务上的标签</li>
<li><code>annotations</code>：任务注释</li>
</ul>


###### <code>CALENDAR</code> - 日历 {#section-d4bcb70f61f5}


<pre><code>CALENDAR due_date
FROM #meeting OR #deadline
WHERE due_date &gt;= date(today)
</code></pre>
<p><strong>日历字段</strong>：</p>
<ul>
<li>日期字段必须为 <code>Date</code> 类型</li>
<li>支持按天、周、月聚合显示</li>
<li>可配置颜色和图标</li>
</ul>


#### 3.查询子句 {#section-8cd14851f174}




###### <code>FROM</code> - 数据源定义 {#section-da3dfe6d0b6e}


<pre><code>TABLE *
FROM 
  #tag1 OR #tag2                    -- 标签逻辑
  &quot;Folder/Subfolder&quot;                -- 文件夹路径
  [[Note A]] AND [[Note B]]         -- 链接交集
  outgoing([[当前笔记]])            -- 出链笔记
  [[笔记A]] - [[笔记B]]             -- 链接范围
WHERE ...
</code></pre>


###### <code>WHERE</code> - 谓词逻辑 {#section-f2bd3e6f0924}


<pre><code>TABLE *
WHERE 
  -- 比较运算
  priority &gt; 2
  status = &quot;进行中&quot; OR status = &quot;待开始&quot;
  
  -- 空值检查
  field != null AND field != &quot;&quot;
  
  -- 字符串操作
  regexmatch(&quot;.*会议.*&quot;, title)
  contains(description, &quot;关键&quot;)
  startswith(file.name, &quot;2024&quot;)
  length(summary) &gt; 100
  
  -- 日期运算
  due_date &gt;= date(today) - dur(7 days)
  due_date &lt;= date(today) + dur(30 days)
  dateformat(due_date, &quot;yyyy-MM&quot;) = &quot;2024-05&quot;
  
  -- 集合操作
  any(links, (l) =&gt; contains(l, &quot;项目&quot;))
  all(tags, (t) =&gt; t != &quot;#archive&quot;)
  array.length(files) &gt; 3
  
  -- 文件属性
  file.ctime &gt;= date(2024-01-01)
  file.size &lt; 10240  -- 小于10KB
  file.tags.length &gt;= 2
</code></pre>


###### <code>SORT</code> - 排序 {#section-f3a0f910dfd9}


<pre><code>TABLE *
SORT
  -- 基本排序
  priority DESC,
  due_date ASC,
  file.name
  
  -- 条件排序
  choice(status = &quot;紧急&quot;, 1, status = &quot;重要&quot;, 2, 3),
  
  -- 表达式排序
  length(description) DESC,
  (due_date - date(today)) ASC  -- 按剩余天数排序
</code></pre>


###### <code>GROUP BY</code> - 分组聚合 {#section-a07493c9ba29}


<pre><code>TABLE
  rows.file.link AS &quot;相关文档&quot;,
  rows.作者 AS &quot;作者列表&quot;,
  length(rows) AS &quot;文档数量&quot;,
  avg(rows.评分) AS &quot;平均评分&quot;
FROM #book
GROUP BY 分类
SORT length(rows) DESC
</code></pre>
<p><strong>分组后的字段</strong>：</p>
<ul>
<li><code>rows</code>：分组内的所有行</li>
<li><code>rows.file</code>：分组内所有文件对象</li>
<li>可对 <code>rows</code> 进行聚合操作</li>
</ul>

