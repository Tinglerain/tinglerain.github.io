# 03. Sed

<p><code>sed</code>(stream editor) takes the input text, does the specified operations on every line (unless otherwise specified) and prints the modified text. The specified operations can be append, insert, delete or substitute</p>
<p>Always we should use <code>-i</code> (in-place) option to modify the original file directly (without this, it only previews without saving). Or you can use <code>&gt;</code> to save in a new file</p>
<p><code>s</code> means substitute<br>
<code>g</code> means global replace. By default only the first occurrence of the match in each line is replaced. Adding 'g' replaces all occurrences in the line.</p>
<pre><code># Replace every occurrence of Nick or nick with John.
$ sed -i 's/Nick|nick/John/g' report.txt

# Add spaces to the left of a text
$ sed 's/^/ /' file.txt

# Add semicolon to the right of a text
$ sed 's/$/;/' file.txt
</code></pre>
<p><code>d</code> means delete</p>
<pre><code># Delete lines matching a pattern
$ sed '/pattern/d' file
$ sed '/^$/d' file

# Delete all comments from all .cpp files
$ sed -i '/^\/\//d' *.cpp

# Delete line 5
$ sed '5d' file

# Delete the last line
$ sed '$d' file
</code></pre>

