# 02. System

<p>我们看到这组文件：</p>
<pre><code>/usr
/bin
/sbin
/lib
/boot
/opt
/snap
</code></pre>


## 1. usr {#section-d9b450349e75}


<p><code>/usr</code> 是现代 Ubuntu 中系统软件和静态资源的核心目录，其中比较重要的是：</p>
<pre><code>/usr
│
├── bin       → 用户程序
├── sbin      → 系统管理程序
├── lib       → 库
├── share     → 与架构无关的共享数据
├── include   → C/C++ 头文件
└── local     → 本机管理员安装的软件
</code></pre>


#### 1.1 bin {#section-3063ca0bd9f8}


<p>执行 <code>ls /usr/bin</code> ，可以看到许多可执行程序（executables）</p>
<pre><code>$ which ls
/usr/bin/ls
$ which python3
/usr/bin/python3
</code></pre>
<p>通过 <code>which</code> 命令也可以看到他们都存放于 /usr/bin</p>
<p>那根目录下的 /bin 呢？</p>
<pre><code>$ ls -ld /bin
lrwxrwxrwx 1 root root 7  9月 21  2025 /bin -&gt; usr/bin

$ readlink -f /bin
/usr/bin
</code></pre>
<p>可以发现，/bin 实际上就是 /usr/bin 的软链接，/sbin 和 /lib 同理</p>


#### 1.2 lib {#section-8d8d80d1ad06}


<p>/lib 存放共享库（shared library）</p>
<p>可以用 <code>ldd</code> （list dynamic dependencies）查看一个程序运行所依赖的库：</p>
<pre><code>$ ldd /usr/bin/ls
	linux-vdso.so.1 (0x00007ffe6d1ab000)
	libselinux.so.1 =&gt; /lib/x86_64-linux-gnu/libselinux.so.1 (0x000071139f115000)
	libc.so.6 =&gt; /lib/x86_64-linux-gnu/libc.so.6 (0x000071139ee00000)
	libpcre2-8.so.0 =&gt; /lib/x86_64-linux-gnu/libpcre2-8.so.0 (0x000071139f07b000)
	/lib64/ld-linux-x86-64.so.2 (0x000071139f190000)
</code></pre>


#### 1.3 share {#section-6b1340e8a060}


<p>/share 存放与 CPU 架构无关的共享数据，它们本质上是<strong>纯数据文件</strong>（文本、图片、音频、配置等），可以在任何架构的系统上通用，不需要重新编译</p>
<p>举个例子，/usr/share/backgrounds 存放着壁纸图片</p>


#### 1.4 include {#section-b9a92d40cb14}


<p>这里通常包含系统和开发库提供的 header files，比如 stdio.h</p>


#### 1.5 local {#section-bdf0f53b1ef2}


<p>一般来说，系统安装的软件会存放在 /usr，包括用 apt、dpkg 安装的软件；而用户手动编译的软件存放进 /usr/local，比如进入 /usr/local/include 里面可以发现 gtsam、gtsam_points等</p>


## 2. boot {#section-30929f5132ec}


<p>/boot 是 Linux 系统中的启动分区，它的核心作用是存放引导加载程序（Bootloader）和 Linux 内核，确保操作系统能够正常启动。以下是它的主要内容与关键机制：</p>
<ul>
<li><strong>Linux 内核（vmlinuz）</strong>：操作系统的核心文件，负责管理硬件、内存和进程</li>
<li><strong>初始内存盘（initramfs / initrd）</strong>：一个临时文件系统，在真正的根分区挂载前，负责加载硬盘驱动等必要模块</li>
<li><strong>引导加载程序（GRUB）</strong>：启动菜单的配置文件（如 <code>grub.cfg</code>）和阶段文件，用于选择启动哪个系统或内核版本</li>
<li><strong>系统映射（System.map）</strong>：内核符号表，主要用于调试和解析内存地址</li>
</ul>


## 3. opt {#section-edc76a6b93c3}


<p>opt 它主要用于独立的、额外安装的软件包，尤其是那些不太适合融入系统标准目录布局的软件</p>
<pre><code>$ ls /opt
Foxglove  google  microsoft  Obsidian  ros  wechat
</code></pre>
<p>与 /usr 的不同点：</p>
<ul>
<li><strong>/usr</strong> 采用<strong>分散式</strong>结构：软件的文件被打散并归类到子目录中
<ul>
<li>可执行文件放在 <code>/usr/bin</code></li>
<li>库文件放在 <code>/usr/lib</code></li>
<li>配置文件放在 <code>/etc</code>（注意，配置文件通常不放在 <code>/usr</code> 下）</li>
<li>共享资源放在 <code>/usr/share</code></li>
<li>当你安装一个软件时，它的文件会分别进入各个对应的系统文件夹中</li>
</ul>
</li>
<li><strong>/opt</strong> 采用<strong>自包含式</strong>结构：每个第三方软件拥有独立的子目录
<ul>
<li>例：<code>/opt/google/chrome/</code> 包含 Chrome 浏览器的二进制文件、库文件和资源</li>
<li>卸载软件时，直接删除 <code>/opt/软件名</code> 目录即可，不会污染系统其他目录</li>
</ul>
</li>
</ul>
<p>而 <code>/snap</code> 是 Ubuntu 推出的 Snap 包格式在系统中的核心挂载点，里面存放的并不是传统解压好的软件文件，而是将每个软件及其所有依赖打包成独立的只读压缩镜像，并通过“挂载”技术虚拟成目录；每个软件的不同版本会并行存在于此，系统通过指针切换版本实现秒级更新和回滚，且所有文件均为只读，从而保证了极强的安全性和依赖隔离，但其代价是占用空间较大且启动速度相对稍慢</p>

