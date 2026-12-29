# JavaScript Basics

<p>在Obsidian中，在代码块后面接上 <code>javascript</code> ，就可进入Javascript代码模式</p>


## 变量和数据类型 {#section-806cf15db1a4}


<hr>
<pre><code class="language-javascript"><span class="hljs-keyword">let</span> name = <span class="hljs-string">&quot;汀&quot;</span>;
<span class="hljs-keyword">const</span> age = <span class="hljs-number">25</span>;        <span class="hljs-comment">// 数字，const是常量</span>
<span class="hljs-keyword">var</span> score = <span class="hljs-number">95.5</span>;      <span class="hljs-comment">// 数字，var是旧写法</span>
<span class="hljs-keyword">let</span> isStudent = <span class="hljs-literal">true</span>;

<span class="hljs-keyword">let</span> fruits = [<span class="hljs-string">&quot;apple&quot;</span>, <span class="hljs-string">&quot;banana&quot;</span>, <span class="hljs-string">&quot;orange&quot;</span>];
<span class="hljs-keyword">let</span> numbers = [<span class="hljs-number">1</span>, <span class="hljs-number">2</span>, <span class="hljs-number">3</span>, <span class="hljs-number">4</span>, <span class="hljs-number">5</span>];

<span class="hljs-keyword">let</span> person = {
	<span class="hljs-attr">name</span>: <span class="hljs-string">&quot;汀&quot;</span>,
	<span class="hljs-attr">age</span>: <span class="hljs-number">18</span>
};
</code></pre>
<blockquote>
<p><strong>吐槽：</strong><br>
怎么有种C和Python杂糅感</p>
</blockquote>


## 运算符 {#section-6a4b1a3683a3}


<hr>
<pre><code class="language-javascript"><span class="hljs-keyword">let</span> a = <span class="hljs-number">10</span> + <span class="hljs-number">5</span> * <span class="hljs-number">4</span> / <span class="hljs-number">2</span> - <span class="hljs-number">6</span> % <span class="hljs-number">3</span>;
<span class="hljs-keyword">let</span> b = <span class="hljs-number">7</span> - <span class="hljs-number">6</span> % <span class="hljs-number">3</span>;
<span class="hljs-keyword">let</span> c = <span class="hljs-number">10</span>;
<span class="hljs-keyword">let</span> d = (c == <span class="hljs-string">&quot;10&quot;</span>);  <span class="hljs-comment">// true</span>
<span class="hljs-keyword">let</span> e = (c === <span class="hljs-string">&quot;10&quot;</span>); <span class="hljs-comment">// false 类型相同</span>

<span class="hljs-keyword">let</span> i = <span class="hljs-literal">true</span>;
<span class="hljs-keyword">let</span> j = <span class="hljs-literal">false</span>;
<span class="hljs-keyword">let</span> x = <span class="hljs-literal">true</span> &amp;&amp; <span class="hljs-literal">false</span>;
<span class="hljs-keyword">let</span> y = <span class="hljs-literal">true</span> || <span class="hljs-literal">false</span>;
<span class="hljs-keyword">let</span> z = !x;
</code></pre>


## 控制流，循环和函数 {#section-10edf841fa8d}


<hr>
<pre><code class="language-javascript"><span class="hljs-keyword">if</span> (x == <span class="hljs-number">1</span>) {
} <span class="hljs-keyword">else</span> <span class="hljs-keyword">if</span> (x == <span class="hljs-number">2</span>) {
} <span class="hljs-keyword">else</span> {}

<span class="hljs-keyword">switch</span>(x) {
	<span class="hljs-keyword">case</span> <span class="hljs-number">0</span>: x = <span class="hljs-number">1</span>; <span class="hljs-keyword">break</span>;
}

<span class="hljs-keyword">let</span> is_ok = x &gt; <span class="hljs-number">1</span> ? <span class="hljs-number">1</span> : <span class="hljs-number">0</span>; 

<span class="hljs-keyword">for</span> (<span class="hljs-keyword">let</span> i = <span class="hljs-number">0</span>; i &lt; <span class="hljs-number">5</span>; i++) {}
<span class="hljs-keyword">for</span> (<span class="hljs-keyword">let</span> fruit <span class="hljs-keyword">of</span> fruits) {}    <span class="hljs-comment">// 遍历数组</span>
<span class="hljs-keyword">for</span> (<span class="hljs-keyword">let</span> key <span class="hljs-keyword">in</span> person) {}      <span class="hljs-comment">// 遍历对象</span>
<span class="hljs-keyword">while</span> () {}

<span class="hljs-keyword">function</span> <span class="hljs-title function_">great</span>(<span class="hljs-params">name</span>) {
	<span class="hljs-keyword">return</span> <span class="hljs-string">`你好，<span class="hljs-subst">${name}</span>！`</span>;
}
</code></pre>

