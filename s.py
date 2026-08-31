def hex_to_utf8(hex_str):
    if len(hex_str) % 2 == 1:
        hex_str = '0' + hex_str
    return bytes.fromhex(hex_str).decode('utf-8')

def utf8_to_hex(text) -> str:
    return text.encode('utf-8').hex()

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

title_data = []
for title in titles:
    title_data.append(TitleMeta(title))

for title in title_data:
    title.print_out()

hex_part_all_xored : int = 0
text_part_all_xored : int = 0
for title in title_data:
    hex_part_all_xored ^= title.hex_part_literal
    text_part_all_xored ^= title.text_part_hex_literal

print(f"hex_part_all_xored: {hex(hex_part_all_xored)} - {hex_to_utf8(format(hex_part_all_xored, 'x'))}")
print(f"text_part_all_xored: {hex(text_part_all_xored)} - {hex_to_utf8(format(text_part_all_xored, 'x'))}")