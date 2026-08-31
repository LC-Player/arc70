texts = ["Light", "Wrath", "Myth", "Conflict", "Serenity", "Dreams"]

titles = [
    "5F54545D40595741.B4RHODVC", 
    "59005D0B40595741.DLBp4pcP",
    "5F545B5F40595741.CNunTKTU",
    "3B2C24503B3F2C3A.DO8GgMmz",
    "5F575D5A40595741.C_Sb_hMS",
    "5F575C0A40595741.Dm8xF4DF"
    ]

class TitleMeta():
    def __init__(self, title_str : str):
        self.title : list[str] = title_str.split('.')
        self.hex_part : str = self.title[0]
        self.text_part : str = self.title[1]
        self.hex_part_to_text : str = hex_to_utf8(self.hex_part)
        self.text_part_to_hex : str = utf8_to_hex(self.text_part)
        self.hex_part_literal : int = int(self.hex_part, 16)
        self.text_part_hex_literal : int = int(self.text_part_to_hex, 16)
        self.hex_xored = self.hex_part_literal ^ self.text_part_hex_literal
        self.hex_xored_text = bytes.fromhex(format(self.hex_xored, 'x')).decode('utf-8')

    def print_out(self):
        print(f"{self.title[0]}.{self.title[1]}.png - ")
        print(f"    {self.hex_part_to_text}.{self.text_part_to_hex}")
        print(f"    literal: {self.hex_part_literal}.{self.text_part_hex_literal}")
        print(f"    xored: {self.hex_xored_text}")
        
        
def hex_to_utf8(hex_str):
    if len(hex_str) % 2 == 1:
        hex_str = '0' + hex_str
    return bytes.fromhex(hex_str).decode('utf-8')

def utf8_to_hex(text) -> str:
    return text.encode('utf-8').hex()

hex1 = 0
path = ""

for i in range(0, len(texts)):
    text = texts[i]
    title = TitleMeta(titles[i])
    # text = text.lower()
    current_hex = utf8_to_hex(text)
    print(f"{text}: {current_hex}")
    hex1 ^= int(current_hex, 16)
    operant = title.text_part_hex_literal
    result = int(current_hex, 16) ^ operant
    result_str = format(result, 'x')
    path += "/" + result_str
    print(f"{text} ^ {title.text_part}: {result_str}")
    
print(f"hex: {hex(hex1)}")
print(f"path: {path}")
    
    