# Commit



## 基础 {#section-89e5e14c8db9}


<p>一个 commit 包括：</p>
<ul>
<li>指向一个 <strong>tree（目录结构）</strong></li>
<li>指向 <strong>parent commit（父提交）</strong></li>
<li>提交信息（message / author 等）</li>
</ul>
<p>commit 指向一个 tree, tree 指向一些 blob ，blob 是整个文件的内容，不是修改的一两行</p>
<p>假设修改了一个文件：</p>
<ol>
<li>生成新的 blob（仅针对修改的文件，旧的直接复用）</li>
<li>生成新的 tree（包含更新后的引用）</li>
<li>沿路径向上，所有父目录 tree 都会更新</li>
<li>生成新的 commit</li>
</ol>
<hr>


## 创建 commit {#section-255ef2f823e4}


<pre><code class="language-bash">git commit <span class="hljs-attr">-m</span> <span class="hljs-string">&quot;message&quot;</span>
git commit <span class="hljs-attr">-am</span> <span class="hljs-string">&quot;message&quot;</span> <span class="hljs-comment"># 同时 add + commit </span>
</code></pre>
<p>注意：-am 只限于已经被 Git 跟踪（tracked）的文件</p>
<pre><code class="language-bash"><span class="hljs-comment"># 修改最后一次提交的 message</span>
git commit <span class="hljs-attr">--amend</span> <span class="hljs-attr">-m</span> <span class="hljs-string">&quot;new message&quot;</span>

<span class="hljs-comment"># 补充提交</span>
git add &lt;file&gt;
git commit <span class="hljs-attr">--amend</span>
</code></pre>
<p>--amend 就是替换上次的commit, 不会生成新的 commit</p>
<hr>


## 查看 commit {#section-6f72a0f5eaa0}


<pre><code class="language-bash">git <span class="hljs-built_in">log</span>  <span class="hljs-comment"># 查看所有 commit</span>
git <span class="hljs-built_in">log</span> <span class="hljs-attr">--oneline</span> <span class="hljs-comment"># 以简洁的方式显示 commit</span>

git show &lt;commit&gt; <span class="hljs-comment"># 查看指定 commit 的详细信息</span>
git diff &lt;commit1&gt; &lt;commit2&gt; <span class="hljs-comment"># 查看两个 commit 之间的差异</span>

git checkout &lt;commit&gt; <span class="hljs-comment"># 切换到指定 commit</span>
git switch <span class="hljs-attr">--detach</span> &lt;commit&gt; <span class="hljs-comment"># 新语法</span>
</code></pre>
<hr>


## 重置和撤销 commit {#section-1cee10133734}


<pre><code class="language-bash">git reset <span class="hljs-attr">--soft</span> &lt;commit&gt; 
git reset <span class="hljs-attr">--hard</span> &lt;commit&gt;

git revert &lt;commit&gt; <span class="hljs-comment"># 撤销，创建一个“反向 commit”，比较安全（适合已push）</span>
</code></pre>
<p>git revert 会创建新提交来&quot;反做&quot;之前的提交<br>
更多对commit的撤销操作详见: <a href="86a3114de8af.html">Undo</a></p>

