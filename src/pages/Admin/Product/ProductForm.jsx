import React, { useEffect, useRef, useState, useMemo } from 'react'
import { Form, Input, InputNumber, Select, Button, Row, Col, message, Switch, Modal } from 'antd'
import { db } from '@/lib/firebase'
import { collection, doc, getDocs, query, setDoc } from 'firebase/firestore'
import { productToPipeString } from '@/utils/product.utils.js'
import { stringToTableInfo as parseStringToTableInfo, tableInfoToString as parseTableInfoToString } from '@/utils/tableInfo.utils.js'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { 
  CATEGORY_OPTIONS, 
  CATEGORY_DISPLAY_NAMES, 
  CATEGORY_TO_COLLECTION 
} from '@/constants'

const reactQuillModules = {
  toolbar: [
    [{ 'header': [1, 2, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    [{ 'indent': '-1' }, { 'indent': '+1' }],
    [{ 'align': [] }],
    ['blockquote'],
    ['link', 'image'],
    ['clean'],
  ],
}

const reactQuillFormats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'color', 'background',
  'list', 'bullet', 'indent',
  'align', 'blockquote', 'code-block',
  'link', 'image'
]

const productTypeOptions = CATEGORY_OPTIONS;

const brandOptions = [
  { label: 'Apple', value: 'Apple' },
  { label: 'Acnos', value: 'Acnos' },
  { label: 'Alpha Works', value: 'Alpha Works' },
  { label: 'Anker', value: 'Anker' },
  { label: 'Bang&Olufsen', value: 'Bang&Olufsen' },
  { label: 'Baseus', value: 'Baseus' },
  { label: 'Beats', value: 'Beats' },
  { label: 'Bose', value: 'Bose' },
  { label: 'Harman Kardon', value: 'Harman Kardon' },
  { label: 'JBL', value: 'JBL' },
  { label: 'Klipsch', value: 'Klipsch' },
  { label: 'Marshall', value: 'Marshall' },
  { label: 'Others', value: 'Others' },
  { label: 'Sennheiser', value: 'Sennheiser' },
  { label: 'Skullcandy', value: 'Skullcandy' },
  { label: 'Sony', value: 'Sony' },
  { label: 'Ultimate Ears', value: 'Ultimate Ears' },
]

const conditionOptions = [
  { label: '99-98% Nobox', value: '99-98% Nobox' },
  { label: '99-98% Fullbox', value: '99-98% Fullbox' },
  { label: 'New Seal', value: 'New Seal' },
]

const colorOptions = [
  { label: 'Đen', value: 'Đen', color: '#000000' },
  { label: 'Trắng', value: 'Trắng', color: '#FFFFFF' },
  { label: 'Đỏ', value: 'Đỏ', color: '#FF0000' },
  { label: 'Đỏ đô', value: 'Đỏ đô', color: '#8B0000' },
  { label: 'Xanh dương', value: 'Xanh dương', color: '#0074D9' },
  { label: 'Xanh navy', value: 'Xanh navy', color: '#001F3F' },
  { label: 'Xanh lá', value: 'Xanh lá', color: '#2ECC40' },
  { label: 'Xanh rêu', value: 'Xanh rêu', color: '#556B2F' },
  { label: 'Vàng', value: 'Vàng', color: '#FFDC00' },
  { label: 'Vàng gold', value: 'Vàng gold', color: '#FFD700' },
  { label: 'Cam', value: 'Cam', color: '#FF851B' },
  { label: 'Tím', value: 'Tím', color: '#B10DC9' },
  { label: 'Tím pastel', value: 'Tím pastel', color: '#D1B3FF' },
  { label: 'Hồng', value: 'Hồng', color: '#FF69B4' },
  { label: 'Hồng pastel', value: 'Hồng pastel', color: '#FFD1DC' },
  { label: 'Xám', value: 'Xám', color: '#AAAAAA' },
  { label: 'Xám đậm', value: 'Xám đậm', color: '#555555' },
  { label: 'Bạc', value: 'Bạc', color: '#C0C0C0' },
  { label: 'Nâu', value: 'Nâu', color: '#8B4513' },
  { label: 'Be', value: 'Be', color: '#F5F5DC' },
  { label: 'Xanh ngọc', value: 'Xanh ngọc', color: '#40E0D0' },
  { label: 'Xanh mint', value: 'Xanh mint', color: '#AAF0D1' },
  { label: 'Xanh lam', value: 'Xanh lam', color: '#4682B4' },
  { label: 'Xanh pastel', value: 'Xanh pastel', color: '#B2F9FC' },
  { label: 'Khác', value: 'Khác', color: '#888888' },
]



const getCollectionNameByCategory = (category) => 
  CATEGORY_TO_COLLECTION[category] || 'test';


function ProductForm({ initialValues = {}, onFinish, onCloseForm, type = "add" }) {
  const stabilizeHtmlForQuill = (html) => {
    if (typeof html !== "string") return html;
    return html.replace(/<\/p>\s*<p>(?!)/g, '</p><p></p><p>');
  };

  const initialTableRows = useMemo(() => (
    (initialValues.tableInfo ? parseStringToTableInfo(initialValues.tableInfo) : [{ key: '', value: '' }]).map(r => ({ ...r, value: stabilizeHtmlForQuill(r.value) }))
  ), [initialValues.tableInfo]);

  const [tableRows, setTableRows] = useState(() => (
    initialTableRows.map(r => ({ ...r }))
  ));
  const [category, setCategory] = useState(initialValues.category || '');
  const [colectionName, setColectionName] = useState(getCollectionNameByCategory(initialValues.category || ''));
  const [postOptions, setPostOptions] = useState([])

  const descriptionQuillRef = useRef(null)
  const [description, setDescription] = useState(initialValues.description)
  const [descriptionSavedRange, setDescriptionSavedRange] = useState(null);
  const [imageDescriptionUrl, setImageDescriptionUrl] = useState('')
  const [isImageDescriptionModalOpen, setIsImageDescriptionModalOpen] = useState(false);

  const handleDescriptionImageClick = () => {
    const editor = descriptionQuillRef.current?.getEditor()
    const range = editor?.getSelection()
    if (range) setDescriptionSavedRange(range)
    setIsImageDescriptionModalOpen(true)
  };
  const insertDescriptionImage = () => {
    const editor = descriptionQuillRef.current?.getEditor()

    if (!descriptionSavedRange) {
      message.warning('Vui lòng chọn vị trí trong nội dung để chèn ảnh.')
      return;
    }

    if (!imageDescriptionUrl.trim()) {
      message.warning('Vui lòng nhập đường dẫn hình ảnh hợp lệ.')
      return;
    }

    editor.insertEmbed(descriptionSavedRange.index, 'image', imageDescriptionUrl.trim(), 'user')
    setIsImageDescriptionModalOpen(false)
    setImageDescriptionUrl("")
    setDescriptionSavedRange(null)
  };

  

  const handleDescriptionChange = (val) => {
    setDescription(val)
  }
  useEffect(() => {
    if (descriptionQuillRef.current) {
      descriptionQuillRef.current.getEditor().getModule('toolbar').addHandler('image', handleDescriptionImageClick);
    }
  }, []);


  const highlightsQuillRef = useRef(null)
  const [highlights, setHighlights] = useState(initialValues.highlights)
  const [highlightsSavedRange, setHighlightsSavedRange] = useState(null);
  const [isImageHighlightsModalOpen, setIsImageHighlightsModalOpen] = useState(false);
  const [imageHighlightsUrl, setImageHighlightsUrl] = useState('')


  const handleHighlightsImageClick = () => {
    const editor = highlightsQuillRef.current?.getEditor()
    const range = editor?.getSelection()
    if (range) setHighlightsSavedRange(range)
    setIsImageHighlightsModalOpen(true)
  };
  const insertHighlightsImage = () => {
    const editor = highlightsQuillRef.current?.getEditor()

    if (!highlightsSavedRange) {
      message.warning('Vui lòng chọn vị trí trong nội dung để chèn ảnh.')
      return;
    }

    if (!imageHighlightsUrl.trim()) {
      message.warning('Vui lòng nhập đường dẫn hình ảnh hợp lệ.')
      return;
    }

    editor.insertEmbed(highlightsSavedRange.index, 'image', imageHighlightsUrl.trim(), 'user')
    setIsImageHighlightsModalOpen(false)
    setImageHighlightsUrl("")
    setHighlightsSavedRange(null)
  };

  const handleHighlightsChange = (val) => {
    setHighlights(val)
  }
  useEffect(() => {
    if (highlightsQuillRef.current) {
      highlightsQuillRef.current.getEditor().getModule('toolbar').addHandler('image', handleHighlightsImageClick);
    }
  }, []);

  useEffect(() => {
    if (type === 'edit' && initialValues) {
      setTimeout(() => {
        setHighlights(initialValues.highlights || '')
        setDescription(initialValues.description || '')
      }, 0)
    } else {
      setHighlights('')
      setDescription('')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])


  useEffect(() => {
    setColectionName(getCollectionNameByCategory(category));
  }, [category]);

  useEffect(() => {
    getAllPostTitles();
  }, []);



  const handleAddRow = () => {
    if (tableRows.length >= 10) {
      message.warning('Không thể thêm quá 10 dòng.');
      return;
    }
    setTableRows([...tableRows, { key: '', value: '' }])
  }

  const handleRowChange = (index, field, val) => {
    const newRows = [...tableRows];
    newRows[index][field] = val;
    setTableRows(newRows);
  };

  const handleRemoveRow = (index) => {
    if (tableRows.length <= 1) {
      message.warning('Phải có ít nhất 1 dòng.');
      return;
    }
    const newRows = tableRows.filter((_, i) => i !== index);
    setTableRows(newRows);
  };

  const renderTableRows = () => (

    tableRows.map((row, idx) => (
      <Row gutter={8} key={idx} style={{ marginBottom: 8 }}>
        <Col span={11}>
          <Input
            placeholder="Tên thuộc tính"
            style={{ marginTop: 40 }}
            value={row.key}
            onChange={e => handleRowChange(idx, 'key', e.target.value)}
          />
        </Col>
        <Col span={11}>
          <ReactQuill
            theme="snow"
            placeholder="Giá trị"
            value={row.value}
            formats={reactQuillFormats}
            modules={{
              toolbar: [
                ['bold', 'italic', 'underline', 'strike'],
              ],
            }}
            onChange={(newContent) => {
              handleRowChange(idx, "value", newContent)
            }
            }
          style={{ minHeight: 100 }}
          />
        </Col>
        <Col span={2}>
          <Button danger onClick={() => handleRemoveRow(idx)}>Xóa</Button>
        </Col>
      </Row>
    ))
  )



  const upsertField = async (fieldKey, fieldValue, docId) => {
    const docRef = doc(db, colectionName, docId)
    await setDoc(docRef, { [fieldKey]: fieldValue }, { merge: true })
  }

  const getNextAvailablePage = async () => {
    let pageIndex = 1;
    while (true) {
      const pageName = `page${pageIndex}`;
      const docRef = doc(db, colectionName, pageName);
      const docSnap = await (await import('firebase/firestore')).getDoc(docRef);
      const data = docSnap.exists() ? docSnap.data() : {};
      const fieldCount = Object.keys(data).length;
      if (fieldCount < 250) {
        return pageName;
      }
      pageIndex++;
    }
  };

  const getAllPostTitles = async () => {
    const colRef = collection(db, "productPosts");

    const q = query(colRef);
    const snapshot = await getDocs(q);
    const result = snapshot.docs.map(doc => ({
      value: doc.id,
      label: doc.data().title || '(Không có tiêu đề)',
    }));

    setPostOptions(result);
  };

  const handleFinish = async (values) => {
    const result = {
      ...values,
      product_type: values.category, 
      tags: typeof values.tags === 'string' ? values.tags : (Array.isArray(values.tags) ? values.tags.join(',') : ''),
      images: Array.isArray(values.images) ? values.images.join(';;') : (values.images || ''),
      colors: values.colors || [],
      condition: values.condition || [],
      priceDefault: values.priceDefault || 0,
      priceForSale: values.priceForSale || 0,
      salePercent: values.salePercent || 0, 
      inventories: values.inventories || 0,
      sku: values.sku || '',
      tableInfo: parseTableInfoToString(tableRows),
      isbestSeller: values.isbestSeller, 
      videoUrl: values.videoUrl || '', 
      post: values.post || '',
      hightlights: highlights || '',
      description: description || '',
    }
    try {
      const page = await getNextAvailablePage();
      const pipeString = productToPipeString(result, colectionName, page)
      const timestamp = Math.floor(Date.now() / 1000)
      await upsertField(timestamp, pipeString, page)
      message.success('Thêm sản phẩm thành công!')
    } catch (err) {
      console.error('Thêm sản phẩm thất bại:', err)
      message.error('Thêm sản phẩm thất bại!')
    }
  }

  const handleFormFinish = async (values) => {
    values.tableInfo = parseTableInfoToString(tableRows);
    values.highlights = highlights
    values.description = description
    if (onFinish) {
      await onFinish(values);
    } else {
      await handleFinish(values);
      onCloseForm()
    }
  }
  const [form] = Form.useForm();
  const handleAutoCalculate = (changedValues, allValues) => {
    const { priceDefault, priceForSale, salePercent } = allValues;
    const changedField = Object.keys(changedValues)[0];

    if (
      priceDefault &&
      salePercent &&
      changedField === 'priceDefault'
    ) {
      const newBanLe = Math.round(priceDefault * (1 - salePercent / 100));
      form.setFieldsValue({ priceForSale: newBanLe });
    }

    if (
      priceDefault &&
      priceForSale &&
      changedField === 'priceDefault'
    ) {
      const newPercent = Math.round((1 - priceForSale / priceDefault) * 100);
      form.setFieldsValue({ salePercent: newPercent });
    }

    if (
      priceDefault &&
      priceForSale &&
      salePercent &&
      changedField === 'priceForSale'
    ) {
      const newPercent = Math.round((1 - priceForSale / priceDefault) * 100);
      form.setFieldsValue({ salePercent: newPercent });
    }

    if (
      priceDefault &&
      priceForSale &&
      salePercent &&
      changedField === 'salePercent'
    ) {
      const newBanLe = Math.round(priceDefault * (1 - salePercent / 100));
      form.setFieldsValue({ priceForSale: newBanLe });
    }

    if (
      priceDefault &&
      priceForSale &&
      !salePercent &&
      changedField === 'priceForSale'
    ) {
      const percent = Math.round((1 - priceForSale / priceDefault) * 100);
      form.setFieldsValue({ salePercent: percent });
    }

    if (
      priceDefault &&
      salePercent &&
      !priceForSale &&
      changedField === 'salePercent'
    ) {
      const price = Math.round(priceDefault * (1 - salePercent / 100));
      form.setFieldsValue({ priceForSale: price });
    }
  };


  return (
    <div>
      <Form
        layout="vertical"
        initialValues={initialValues}
        style={{ maxWidth: '100%', width: '100%' }}
        onFinish={handleFormFinish}
        form={form}
        onValuesChange={handleAutoCalculate}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Danh mục" name="category" rules={[{ required: true, message: 'Vui lòng chọn loại sản phẩm' }]}>
              <Select options={productTypeOptions} onChange={val => { setCategory(val); form.setFieldsValue({ category: val }) }} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Thương hiệu" name="brand" rules={[{ required: true, message: 'Vui lòng chọn thương hiệu' }]}>
              <Select options={brandOptions} showSearch placeholder="Chọn thương hiệu" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Tên sản phẩm" name="name" rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm' }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Màu sắc" name="colors" rules={[{ required: true, message: 'Vui lòng nhập màu sắc' }]}>
              <Select
                mode="single"
                placeholder="Chọn màu sắc"
                optionLabelProp="label"
                options={colorOptions.map(opt => ({
                  ...opt,
                  label: (
                    <span>
                      <span style={{
                        display: 'inline-block',
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: opt.color,
                        border: '1px solid #ccc',
                        marginRight: 8,
                        verticalAlign: 'middle'
                      }} />
                      {opt.label}
                    </span>
                  )
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Tình trạng bán" name="condition" rules={[{ required: true, message: 'Vui lòng nhập tình trạng bán' }]}>
              <Select
                mode="single"
                placeholder="Chọn tình trạng bán"
                options={conditionOptions}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Bán chạy" name="isbestSeller" valuePropName="checked">
              <Switch checkedChildren="Có" unCheckedChildren="Không" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              label="Giá gốc (VNĐ)"
              name="priceDefault"
              rules={[
                { required: true, message: 'Vui lòng nhập giá bán buôn' },
                { type: 'number', min: 0, message: 'Chỉ nhập số lớn hơn hoặc bằng 0' }
              ]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                formatter={value => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' vnđ' : ''}
                parser={value => value.replace(/[vnđ,]/g, '').trim()}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label="Giá bán (VNĐ)"
              name="priceForSale"
              rules={[
                { required: true, message: 'Vui lòng nhập giá bán lẻ' },
                { type: 'number', min: 0, message: 'Chỉ nhập số lớn hơn hoặc bằng 0' }
              ]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                formatter={value => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' vnđ' : ''}
                parser={value => value.replace(/[vnđ,]/g, '').trim()}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label="Phần trăm giảm (%)"
              name="salePercent"
              rules={[
                { required: false, message: 'Vui lòng nhập phần trăm giảm giá (nếu có)' },
                { type: 'number', min: 0, message: 'Chỉ nhập số lớn hơn hoặc bằng 0' }
              ]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                formatter={value => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' %' : ''}
                parser={value => value.replace(/[\s,%]/g, '')}
                placeholder="Nhập giá sale (nếu có)"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Video sản phẩm (YouTube)" name="videoUrl">
              <Input placeholder="Dán link video YouTube sản phẩm (nếu có)" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Hình ảnh" name="images">
              <Select
                mode="tags"
                style={{ width: '100%' }}
                placeholder="Nhập link hình ảnh, Enter để thêm"
                tokenSeparators={[',', ' ']}
                open={false} 
                styles={{
                  popup: {
                    root: {
                      display: 'none',
                    },
                  },
                }} 
                tagRender={({ label, closable, onClose }) => (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '2px 8px',
                      background: '#e6f7ff',
                      borderRadius: '4px',
                      margin: '2px',
                      fontSize: 13,
                      maxWidth: '100%',
                      overflowWrap: 'break-word',
                      wordBreak: 'break-all',
                    }}
                  >
                    <a
                      href={label}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: '#1890ff',
                        textDecoration: 'underline',
                        maxWidth: 'calc(100% - 20px)',
                        overflowWrap: 'break-word',
                        wordBreak: 'break-all',
                      }}
                    >
                      {label}
                    </a>
                    {closable && (
                      <span
                        onClick={onClose}
                        style={{ marginLeft: 8, cursor: 'pointer', color: '#f5222d' }}
                      >
                        ×
                      </span>
                    )}
                  </div>
                )}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={14}>
          <Col span={12}>
            <Form.Item label="Đặc điểm nổi bật">
              <ReactQuill
                ref={descriptionQuillRef}
                theme="snow"
                value={description}
                onChange={handleDescriptionChange}
                modules={reactQuillModules}
                formats={reactQuillFormats}
                style={{ height: '100%', minHeight: 100 }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Tính năng nổi bật">
              <ReactQuill
                ref={highlightsQuillRef}
                theme="snow"
                value={highlights}
                onChange={handleHighlightsChange}
                modules={reactQuillModules}
                formats={reactQuillFormats}
                style={{ height: '50%', minHeight: 100 }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          label="Bài viết sản phẩm"
          name="post"
          style={{ width: '100%' }} 
        >
          <Select
            mode="single"
            placeholder="Chọn bài viết đính kèm"
            options={postOptions}
          />
        </Form.Item>

        <Form.Item label="Thông số kỹ thuật">
          {renderTableRows()}
          <Button type="primary" onClick={handleAddRow} style={{ marginTop: 8, color: '#1890ff', border: '1px solid #1890ff', backgroundColor: 'white', borderRadius: '8px', fontWeight: '500' }}>
            Thêm thuộc tính
          </Button>
        </Form.Item>

        <Form.Item>
          <div style={{ textAlign: 'right', marginRight: 20 }}>
         
            <Button type="primary" htmlType="submit">
              Lưu
            </Button>
          </div>
        </Form.Item>
      </Form>
      <Modal
        title="Thêm URL Hình ảnh"
        open={isImageHighlightsModalOpen}
        onOk={insertHighlightsImage}
        onCancel={() => setIsImageHighlightsModalOpen(false)}
        okText="Thêm"
        cancelText="Thoát"
      >
        <Input
          value={imageHighlightsUrl}
          onChange={(e) => setImageHighlightsUrl(e.target.value)}
          placeholder="Nhập link hình ảnh"
        />
      </Modal>
      <Modal
        title="Thêm URL Hình ảnh"
        open={isImageDescriptionModalOpen}
        onOk={insertDescriptionImage}
        onCancel={() => setIsImageDescriptionModalOpen(false)}
        okText="Thêm"
        cancelText="Thoát"
      >
        <Input
          value={imageDescriptionUrl}
          onChange={(e) => setImageDescriptionUrl(e.target.value)}
          placeholder="Nhập link hình ảnh"
        />
      </Modal>
    </div>

  )
}

export default ProductForm