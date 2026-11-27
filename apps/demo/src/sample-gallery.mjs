const samples = [
  {
    "id": "photo-cat",
    "label": "原有猫咪",
    "src": "./assets/sample-cat.png",
    "filename": "sample-cat.png"
  },
  {
    "id": "round_4_147",
    "label": "柴犬",
    "src": "./assets/repository-samples/round_4_147.webp",
    "filename": "round_4_147.webp",
    "attribution": "YOpaoloyang",
    "license": "CC BY-SA 4.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Vino_the_shiba.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    "id": "round_2_154",
    "label": "垂耳兔",
    "src": "./assets/repository-samples/round_2_154.webp",
    "filename": "round_2_154.webp",
    "attribution": "Mallowtek",
    "license": "CC BY-SA 3.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Lapin_nain_b%C3%A9lier_(face).JPG",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    "id": "round_4_102",
    "label": "牡丹鹦鹉",
    "src": "./assets/repository-samples/round_4_102.webp",
    "filename": "round_4_102.webp",
    "attribution": "Bernard Spragg. NZ from Christchurch, New Zealand",
    "license": "CC0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Peachfaced_love_bird.(Agapornis)_(9779475121).jpg",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en"
  },
  {
    "id": "round_2_083",
    "label": "虎斑猫",
    "src": "./assets/repository-samples/round_2_083.webp",
    "filename": "round_2_083.webp",
    "attribution": "Nino Barbieri",
    "license": "CC BY 2.5",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Mackerel_tabby_cat.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5"
  },
  {
    "id": "round_3_013",
    "label": "金毛犬",
    "src": "./assets/repository-samples/round_3_013.webp",
    "filename": "round_3_013.webp",
    "attribution": "Dietmar Rabich",
    "license": "CC BY-SA 4.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Hausd%C3%BClmen,_Golden_Retriever_--_2022_--_5530_(kreativ).jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    "id": "round_3_194",
    "label": "长毛兔",
    "src": "./assets/repository-samples/round_3_194.webp",
    "filename": "round_3_194.webp",
    "attribution": "OxPhotographie",
    "license": "CC BY-SA 4.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Teddykaninchen.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    "id": "round_4_177",
    "label": "花色豚鼠",
    "src": "./assets/repository-samples/round_4_177.webp",
    "filename": "round_4_177.webp",
    "attribution": "Gourami Watcher",
    "license": "CC BY-SA 3.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Orange_and_White_Juvenile_Gunea_Pig.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    "id": "round_2_149",
    "label": "猫咪侧脸",
    "src": "./assets/repository-samples/round_2_149.webp",
    "filename": "round_2_149.webp",
    "attribution": "Vanourte",
    "license": "CC BY-SA 4.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Photo_de_mon_chaton.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    "id": "round_3_109",
    "label": "杜宾犬",
    "src": "./assets/repository-samples/round_3_109.webp",
    "filename": "round_3_109.webp",
    "attribution": "Jack Berry",
    "license": "CC BY 2.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Obi_portrait_dobermann.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
  },
  {
    "id": "round_2_042",
    "label": "侏儒兔",
    "src": "./assets/repository-samples/round_2_042.webp",
    "filename": "round_2_042.webp",
    "attribution": "SloMo2639",
    "license": "Public domain",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Netherland_Dwarf_Bunny-Strider.JPG",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/"
  },
  {
    "id": "round_4_170",
    "label": "玄凤鹦鹉",
    "src": "./assets/repository-samples/round_4_170.webp",
    "filename": "round_4_170.webp",
    "attribution": "Calvinturbo",
    "license": "CC BY-SA 3.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Valkparkiet_Ulani_op_de_bank.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    "id": "round_3_137",
    "label": "暹罗猫",
    "src": "./assets/repository-samples/round_3_137.webp",
    "filename": "round_3_137.webp",
    "attribution": "Andrey Butko",
    "license": "CC BY-SA 3.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B8%D0%B0%D0%BC%D1%81%D0%BA%D0%B0%D1%8F_%D0%BA%D0%BE%D1%88%D0%BA%D0%B0.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    "id": "round_4_125",
    "label": "牛头梗",
    "src": "./assets/repository-samples/round_4_125.webp",
    "filename": "round_4_125.webp",
    "attribution": "Melissa Thereliz",
    "license": "CC BY-SA 2.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:BULL_TERRIER_Agosto_2010.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    "id": "round_4_184",
    "label": "棕色垂耳兔",
    "src": "./assets/repository-samples/round_4_184.webp",
    "filename": "round_4_184.webp",
    "attribution": "Nataliekwortnik",
    "license": "CC BY-SA 4.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Emotional_Support_Bunny.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    "id": "round_4_030",
    "label": "非洲灰鹦鹉",
    "src": "./assets/repository-samples/round_4_030.webp",
    "filename": "round_4_030.webp",
    "attribution": "Thomas Quine",
    "license": "CC BY 2.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:African_Grey_Parrot_(25085921236).jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
  },
  {
    "id": "round_2_216",
    "label": "波斯猫",
    "src": "./assets/repository-samples/round_2_216.webp",
    "filename": "round_2_216.webp",
    "attribution": "Andrey",
    "license": "CC BY 2.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Doll_face_silver_Persian_2.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
  },
  {
    "id": "round_4_237",
    "label": "白色狗狗",
    "src": "./assets/repository-samples/round_4_237.webp",
    "filename": "round_4_237.webp",
    "attribution": "epSos.de",
    "license": "CC BY 2.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:White_dog_smiling_on_ceramics.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
  },
  {
    "id": "round_2_136",
    "label": "灰色垂耳兔",
    "src": "./assets/repository-samples/round_2_136.webp",
    "filename": "round_2_136.webp",
    "attribution": "Takkiln",
    "license": "CC BY-SA 4.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Grey_Holland_Lop_rabbit.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    "id": "round_2_160",
    "label": "虎皮鹦鹉",
    "src": "./assets/repository-samples/round_2_160.webp",
    "filename": "round_2_160.webp",
    "attribution": "Tylwyth Eldar",
    "license": "CC BY-SA 4.0",
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Parc_australien_-_Perruche_ondul%C3%A9e_09.jpg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  }
]

export function createSampleGallery({ container, status, credit, expandButton, load }) {
  let busy = false
  let loading = false
  let selected = null
  let buttonsCreated = 0
  const buttons = samples.map(sample => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'sample-tile'
    button.dataset.sampleId = sample.id
    button.setAttribute('aria-pressed', 'false')
    button.setAttribute('aria-label', `使用${sample.label}生成图纸`)
    const image = document.createElement('img')
    image.src = sample.src
    image.alt = ''
    image.loading = 'lazy'
    image.width = 48
    image.height = 48
    button.hidden = buttonsCreated >= 8
    buttonsCreated += 1
    const label = document.createElement('span')
    label.textContent = sample.label
    button.append(image, label)
    button.addEventListener('click', async () => {
      if (busy || loading) return
      loading = true
      update()
      status.textContent = `正在读取${sample.label}…`
      try {
        await load(sample)
        select(sample.id)
      } catch (error) {
        console.error(error)
        status.textContent = '示例加载失败，请再点一次。'
      } finally {
        loading = false
        update()
      }
    })
    container.append(button)
    return button
  })
  let expanded = false
  expandButton.addEventListener('click', () => {
    expanded = !expanded
    expandButton.setAttribute('aria-expanded', String(expanded))
    expandButton.textContent = expanded ? '收起原图' : `展开全部 ${samples.length} 张`
    buttons.forEach((button, index) => { button.hidden = !expanded && index >= 8 })
  })
  function select(id) {
    selected = id
    const sample = samples.find(item => item.id === id)
    status.textContent = sample ? `当前原图：${sample.label}` : '当前原图：自选图片'
    credit.replaceChildren()
    if (sample?.sourcePage) {
      credit.append(`${sample.attribution} · `)
      for (const [text, href] of [[sample.license, sample.licenseUrl], ['原图出处', sample.sourcePage]]) {
        const link = document.createElement('a')
        link.textContent = text
        link.href = href
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        credit.append(link, ' ')
      }
    } else {
      credit.textContent = sample ? '项目原有猫咪示例 · 含主体蒙版' : '已使用上传图片'
    }
    update()
  }
  function update() {
    container.setAttribute('aria-busy', String(busy || loading))
    for (const button of buttons) {
      button.disabled = busy || loading
      button.setAttribute('aria-pressed', String(button.dataset.sampleId === selected))
    }
  }
  return {
    setBusy(value) { busy = value; update() },
    select,
  }
}
