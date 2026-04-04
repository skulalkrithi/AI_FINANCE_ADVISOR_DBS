with open('out.txt', 'r', encoding='utf-16le') as f:
    text = f.read()
    with open('out_ascii.txt', 'w', encoding='utf-8') as f2:
        f2.write(text)
