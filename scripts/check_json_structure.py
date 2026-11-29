import json
import sys

path = sys.argv[1]
s = open(path, 'r', encoding='utf-8').read()
stack = []
mismatches = []
string = False
esc = False

for i, c in enumerate(s):
    if string:
        if esc:
            esc = False
        elif c == '\\':
            esc = True
        elif c == '"':
            string = False
    else:
        if c == '"':
            string = True
        elif c in '{[':
            stack.append((c, i))
        elif c in '}]':
            expected = '{' if c == '}' else '['
            if stack and stack[-1][0] == expected:
                stack.pop()
            else:
                mismatches.append((c, i))

print('unmatched:', [(char, s.count('\n', 0, pos) + 1) for char, pos in stack[-30:]])
print('mismatched closing delimiters:', [(char, s.count('\n', 0, pos) + 1) for char, pos in mismatches])
try:
    json.loads(s)
    print('VALID')
except json.JSONDecodeError as error:
    print(error)
