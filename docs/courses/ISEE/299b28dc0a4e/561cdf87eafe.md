# 二极管的应用

<p>前置知识：</p>
<ul>
<li><a href="1b6630848547.html">二极管</a></li>
</ul>


## 1. 整流电路（Rectifiers） {#section-ab81c6987dac}


<p><img loading="lazy" src="../../../assets/media/a0260f4523d7.png" alt="半波整流器.png" ></p>
<p><img loading="lazy" src="../../../assets/media/aea8fd5962e7.png" alt="全波整流器.png" ></p>
<p><img loading="lazy" src="../../../assets/media/ebc5c28e74c5.png" alt="桥式整流器.png" ></p>


## 2. 限幅电路（Limiter Circuit） {#section-ad612ee31082}


<p><img loading="lazy" src="../../../assets/media/fbbc5657e161.png" alt="限幅电路1.png" ></p>
<p>电压输出稳定在导通电压，反向时不导通，斜率为1</p>
<p><img loading="lazy" src="../../../assets/media/adc23e363ed5.png" alt="限幅电路2.png" ></p>
<p>左图，负无穷到5V前二极管一直反偏，5V后，相当于上面的图1<br>
右图，一开始都处于不导通阶段，斜率为1，之后稳定在正向导通电压加齐纳稳定电压</p>


## 3. 箝位电路或直流恢复器（ Clamped capacitor or DC restorer） {#section-a05df31160be}


<p><img loading="lazy" src="../../../assets/media/433887c68df2.png" alt="箝位电路.png" ></p>
<p>外施反向电压，二极管导通，电容快速充电，外施正向电压，二极管不导通，电容缓慢放电，周期很短时，可以看作几乎不放电</p>


## 4. 电压倍增器 {#section-eb885b3880ac}


<p><img loading="lazy" src="../../../assets/media/0a450fdccb28.png" alt="电压倍增器.png" ></p>


## 5. 逻辑门 {#section-1075844e8a33}


<p><img loading="lazy" src="../../../assets/media/860d1dc0a796.png" alt="或门.png" ></p>
<p><img loading="lazy" src="../../../assets/media/d81df9ba7316.png" alt="与门.png" ></p>

