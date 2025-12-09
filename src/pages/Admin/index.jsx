import React, { useEffect, useState } from "react";
import { 
  getAllTaiNgheNhetTai, 
  getAllNewSealTaiNghe, 
  getAllLoaKaraoke, 
  getAllLoaDeBan,
  getAllTaiNgheChupTai, 
  getAllLoaDiDong 
} from "@/utils/product.firestore.js";
import ProductForm from './Product/ProductForm.jsx';
import { Button, Modal, Popconfirm, message, Table, Input, Select } from 'antd';
import { db } from '@/lib/firebase.js';
import { doc, setDoc, updateDoc, deleteField } from 'firebase/firestore';
import { productToPipeString, pipeStringToProduct as pipeStringToProductObject } from '@/utils/product.utils.js'
import { formatPrice } from '@/utils/format.utils.js'

function Admin() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [category, setCategory] = useState("01-nhet-tai-cu");
  const [editModal, setEditModal] = useState({ visible: false, key: '', value: '', page: '', code: '' });
  const [searchText, setSearchText] = useState(""); 
  const [addModal, setAddModal] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const categoryOptions = [
    { label: 'Tai nghe nhét tai cũ', value: '01-nhet-tai-cu' },
    { label: 'Tai nghe chụp tai cũ', value: '02-chup-tai-cu' },
    { label: 'Loa di động cũ', value: '03-di-dong-cu' },
    { label: 'Loa để bàn cũ', value: '04-de-ban-cu' },
    { label: 'Loa karaoke cũ', value: '05-loa-karaoke' },
    { label: 'Hàng new seal', value: '06-hang-newseal' },
  ];

  useEffect(() => {
    let unsubscribe;
    switch (category) {
      case "06-hang-newseal":
        unsubscribe = getAllNewSealTaiNghe(setItems);
        break;
      case "01-nhet-tai-cu":
        unsubscribe = getAllTaiNgheNhetTai(setItems);
        break;
      case "02-chup-tai-cu":
        unsubscribe = getAllTaiNgheChupTai(setItems);
        break;
      case "03-di-dong-cu":
        unsubscribe = getAllLoaDiDong(setItems);
        break;
      case "04-de-ban-cu":
        unsubscribe = getAllLoaDeBan(setItems);
        break;
      case "05-loa-karaoke":
        unsubscribe = getAllLoaKaraoke(setItems);
        break;
      default:
        unsubscribe = getAllTaiNgheNhetTai(setItems);
        break;
    }
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [category]); 


  

  function parsePipeString(pipeString) {
    const arr = String(pipeString)
      .split("|")
      .map(v => (v === "null" ? "" : v));

    return {
      ...pipeStringToProductObject(arr.slice(2), arr[0]),
      _code: arr[0],
      _page: arr[1],
    };
  }

  const buildTableData = () => {
    const pageItems = items[page] || {};
    const rows = Object.entries(pageItems)
      .filter(([key]) => key !== 'id')
      .map(([key, value]) => {
        const obj = parsePipeString(value);
        return {
          key,
          brand: obj.brand || '',
          name: obj.name || '',
          colors: obj.colors || '',
          priceForSale: obj.priceForSale || '',
          priceDefault: obj.priceDefault || '',
          salePercent: obj.salePercent || '',
          isbestSeller: obj.isbestSeller || false,
          condition: obj.condition || '',
          images: Array.isArray(obj.images) ? obj.images : (obj.images ? String(obj.images).split(';;').filter(Boolean) : []),
          description: obj.description || '',
          _code: obj._code,
          _page: obj._page,
          _raw: value,
        };
      });

    if (searchText && searchText.trim() !== '') {
      const q = searchText.toLowerCase();
      return rows.filter(r => {
        const target = [r.brand, r.name, r.colors, r.description, r.condition].join(' ').toLowerCase();
        return target.includes(q);
      });
    }

    return rows;
  };

  const tableData = buildTableData();

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys) => setSelectedRowKeys(keys),
  };

  const antdColumns = [
    { title: 'Thương hiệu', dataIndex: 'brand', key: 'brand', width: 150, ellipsis: true },
    { title: 'Sản phẩm', dataIndex: 'name', key: 'name', width: 200, ellipsis: true },
    { title: 'Màu sắc', dataIndex: 'colors', key: 'colors', width: 100, ellipsis: true },
    { title: 'Giá bán', dataIndex: 'priceForSale', key: 'priceForSale', width: 120, ellipsis: true, render: (v) => v ? formatPrice(Number(v)) : '' },
    { title: 'Giá gốc', dataIndex: 'priceDefault', key: 'priceDefault', width: 120, ellipsis: true, render: (v) => v ? formatPrice(Number(v)) : '' },
    { title: 'Giảm giá', dataIndex: 'salePercent', key: 'salePercent', width: 100, ellipsis: true, render: v => (v || v === 0) ? `${v}%` : '' },
    { title: 'Bán chạy', dataIndex: 'isbestSeller', key: 'isbestSeller', width: 80, render: val => (val ? 'Có' : 'Không') },
    { title: 'Tình trạng', dataIndex: 'condition', key: 'condition', width: 120, ellipsis: true },
    { title: 'Ảnh', dataIndex: 'images', key: 'images', width: 140, render: (field) => {
        const imgs = Array.isArray(field) ? field : (field ? String(field).split(';;').filter(Boolean) : []);
        if (!imgs || imgs.length === 0) return 'Chưa cập nhật';
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 120 }}>
            {imgs.slice(0, 3).map((img, i) => (
              <div key={i} style={{ width: 48, height: 48, borderRadius: 4, overflow: 'hidden', border: '1px solid #eee' }}>
                <img src={img} alt={`img-${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
            {imgs.length > 3 && <div style={{ alignSelf: 'center', fontSize: 12 }}>+{imgs.length - 3}</div>}
          </div>
        );
      }
    },
    { title: 'Mô tả', dataIndex: 'description', key: 'description', width: 360, render: (field) => {
        if (!field || field === 'null' || field === '') return 'Chưa cập nhật';
        return (
          <div style={{ maxWidth: 360, maxHeight: 220, overflow: 'auto', whiteSpace: 'normal', wordBreak: 'break-word' }} dangerouslySetInnerHTML={{ __html: field }} />
        );
      }
    },
    
  ];




  async function handleUpdateProduct(updated, key, code, page) {
    try {
      const collectionName = code;
      const docRef = doc(db, collectionName, page);
      const pipeString = productToPipeString(updated, code, page);
      await setDoc(docRef, { [key]: pipeString }, { merge: true });
      message.success('Cập nhật sản phẩm thành công!');
      setEditModal(false);
    } catch {
      message.error('Cập nhật sản phẩm thất bại!');
    }
  }



  async function handleDeleteProduct(key, code, page) {
    try {
      const collectionName = code;
      const docRef = doc(db, collectionName, page);
      await updateDoc(docRef, { [key]: deleteField() });
      message.success('Xóa sản phẩm thành công!');
      setItems((prevItems) => {
        const newItems = [...prevItems];
        if (newItems[page]) {
          delete newItems[page][key];
        }
        return newItems;
      });
    } catch {
      message.error('Xóa sản phẩm thất bại!');
    }
  }

  return (
    <div>
      <div className="flex gap-2 mb-5 items-center justify-between">
        <div className="flex gap-2 items-center">
          <Button
            type="primary"
             size="middle"
            onClick={() => setAddModal(true)}
          >
            Thêm sản phẩm
          </Button>
          <Button
            disabled={selectedRowKeys.length === 0}
            type="default"
            size="middle"
            onClick={() => {
              // edit first selected
              const firstKey = selectedRowKeys[0];
              const rec = tableData.find(r => r.key === firstKey);
              if (rec) {
                const obj = parsePipeString(rec._raw);
                setEditModal({ visible: true, key: rec.key, value: obj, page: rec._page, code: rec._code });
              }
            }}
          >Sửa</Button>
          <Popconfirm
            title="Bạn chắc chắn muốn xóa các mục đã chọn?"
            onConfirm={async () => {
              // delete all selected
              for (const k of selectedRowKeys) {
                const rec = tableData.find(r => r.key === k);
                if (rec) await handleDeleteProduct(rec.key, rec._code, rec._page);
              }
              setSelectedRowKeys([]);
            }}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button disabled={selectedRowKeys.length === 0} type="primary" danger size="middle">Xóa</Button>
          </Popconfirm>
          <Input.Search
            placeholder="Tìm kiếm sản phẩm..."
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            size="middle"
            style={{ minWidth: 200 }}
            allowClear
          />
        </div>
        <div className="flex gap-2 items-center">

          {items.map((_, idx) => (
            <Button
              key={idx}
              type={page === idx ? 'primary' : 'default'}
              size="middle"
              onClick={() => setPage(idx)}
            >
              {idx + 1}
            </Button>
          ))}

          <Select
            value={category}
            onChange={val => setCategory(val)}
            options={categoryOptions}
            style={{ minWidth: 220 }}
          />


        </div>

      </div>
      {items.length > 0 ? (
        <div>
          <Table
            columns={antdColumns}
            dataSource={tableData}
            rowSelection={rowSelection}
            pagination={false}
            rowKey={(record) => record.key}
            locale={{ emptyText: 'Không có sản phẩm' }}
            scroll={{ x: 1200 }}
          />

          <Modal
            open={editModal.visible}
            title="Cập nhật sản phẩm"
            width="60vw"
            footer={null}
            onCancel={() => setEditModal({ visible: false, key: '', value: '', page: '', code: '' })}
            destroyOnHidden
          >
            <ProductForm
              initialValues={editModal.value}
              onFinish={values => handleUpdateProduct(values, editModal.key, editModal.code, editModal.page)}
              type="edit"
            />
          </Modal>
          <Modal
            open={addModal}
            title="Thêm sản phẩm mới"
            width="60vw"
            footer={null}
            onCancel={() => setAddModal(false)}
            destroyOnHidden
          >
            <ProductForm
              onCloseForm={() => setAddModal(false)}
            />
          </Modal>
        </div>
      ) : null}
    </div>
  );
}

export default Admin;